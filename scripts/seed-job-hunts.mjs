import { MongoClient, ObjectId } from "mongodb";
import fs from "node:fs";
import path from "node:path";

function getEnvValueFromDotEnv(key) {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return undefined;

  const content = fs.readFileSync(envPath, "utf8");
  const line = content
    .split(/\r?\n/)
    .find((entry) => entry.startsWith(`${key}=`));

  if (!line) return undefined;
  return line.slice(key.length + 1).trim();
}

const MONGODB_URI = process.env.MONGODB_URI || getEnvValueFromDotEnv("MONGODB_URI");
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || getEnvValueFromDotEnv("MONGODB_DB_NAME") || "jobapplication";

if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI (env or .env.local)");
}

const sampleJobs = [
  {
    company: "Vercel",
    position: "Frontend Engineer",
    location: "Remote",
    salary: "$130k-$165k",
    tags: ["React", "Next.js"],
    description: "Build polished product UI with React and TypeScript.",
    status: "wishlist",
    columnName: "Wish List",
  },
  {
    company: "GitHub",
    position: "Software Engineer",
    location: "Remote",
    salary: "$140k-$180k",
    tags: ["TypeScript", "Platform"],
    description: "Work on developer tooling and collaboration features.",
    status: "applied",
    columnName: "Applied",
  },
  {
    company: "Stripe",
    position: "Full Stack Engineer",
    location: "Bengaluru",
    salary: "$120k-$155k",
    tags: ["API", "Payments"],
    description: "Develop merchant-facing payment workflows.",
    status: "interviewing",
    columnName: "Interviewing",
  },
  {
    company: "Notion",
    position: "Product Engineer",
    location: "Hybrid",
    salary: "$125k-$160k",
    tags: ["Product", "UX"],
    description: "Create user-facing features for collaborative docs.",
    status: "offer",
    columnName: "Offer",
  },
  {
    company: "Atlassian",
    position: "Backend Engineer",
    location: "Remote",
    salary: "$115k-$145k",
    tags: ["Node.js", "Distributed Systems"],
    description: "Improve issue tracking reliability and scale.",
    status: "rejected",
    columnName: "Rejected",
  },
];

const DEFAULT_COLUMNS = [
  { name: "Wish List", order: 0 },
  { name: "Applied", order: 1 },
  { name: "Interviewing", order: 2 },
  { name: "Offer", order: 3 },
  { name: "Rejected", order: 4 },
];

async function getUsersCollection(db) {
  const candidates = ["user", "users"];

  for (const name of candidates) {
    const exists = await db.listCollections({ name }).hasNext();
    if (exists) {
      return db.collection(name);
    }
  }

  return null;
}

async function seed() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();

    const db = client.db(MONGODB_DB_NAME);
    const boards = db.collection("boards");
    const columns = db.collection("columns");
    const jobs = db.collection("jobapplications");
    const usersCollection = await getUsersCollection(db);

    if (!usersCollection) {
      console.log("No user collection found. Create an account/sign in first.");
      return;
    }

    const users = await usersCollection.find({}).toArray();

    if (users.length === 0) {
      console.log("No users found. Create an account/sign in first.");
      return;
    }

    for (const user of users) {
      const userId = String(user.id || user._id || "");
      if (!userId) continue;

      const existingBoard = await boards.findOne({ userId, name: "Job Hunt" });

      if (existingBoard) continue;

      const createdBoard = await boards.insertOne({
        name: "Job Hunt",
        userId,
        columns: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const boardId = createdBoard.insertedId;

      const columnDocs = DEFAULT_COLUMNS.map((col) => ({
        name: col.name,
        order: col.order,
        boardId,
        jobApplications: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const columnInsertResult = await columns.insertMany(columnDocs);
      const insertedColumnIds = Object.values(columnInsertResult.insertedIds);

      await boards.updateOne(
        { _id: boardId },
        { $set: { columns: insertedColumnIds, updatedAt: new Date() } }
      );
    }

    const targetBoards = await boards.find({ name: "Job Hunt" }).toArray();

    let insertedCount = 0;

    for (const board of targetBoards) {
      const boardId = new ObjectId(board._id);
      const boardColumns = await columns.find({ boardId }).toArray();

      const columnsByName = new Map(
        boardColumns.map((col) => [String(col.name), col])
      );

      for (const sample of sampleJobs) {
        const targetColumn = columnsByName.get(sample.columnName);
        if (!targetColumn) continue;

        const existing = await jobs.findOne({
          boardId,
          company: sample.company,
          position: sample.position,
        });

        if (existing) continue;

        const orderBase = (targetColumn.jobApplications?.length || 0) * 100;

        const doc = {
          company: sample.company,
          position: sample.position,
          location: sample.location,
          salary: sample.salary,
          tags: sample.tags,
          description: sample.description,
          status: sample.status,
          boardId,
          columnId: new ObjectId(targetColumn._id),
          userId: String(board.userId),
          order: orderBase,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const insertResult = await jobs.insertOne(doc);

        await columns.updateOne(
          { _id: new ObjectId(targetColumn._id) },
          { $push: { jobApplications: insertResult.insertedId } }
        );

        insertedCount += 1;
      }
    }

    console.log(`Seed complete. Inserted ${insertedCount} sample job applications.`);
  } finally {
    await client.close();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
