import connectDB from "./db";
import { Board, Column, JobApplication } from "./models";

const DEFAULT_COLUMNS = [
  {
    name: "Wish List",
    order: 0,
  },
  { name: "Applied", order: 1 },
  { name: "Interviewing", order: 2 },
  { name: "Offer", order: 3 },
  { name: "Rejected", order: 4 },
];

const SAMPLE_APPLICATIONS = [
  {
    company: "Vercel",
    position: "Frontend Engineer",
    location: "Remote",
    salary: "$130k-$165k",
    tags: ["React", "Next.js"],
    status: "wishlist",
    columnName: "Wish List",
  },
  {
    company: "GitHub",
    position: "Software Engineer",
    location: "Remote",
    salary: "$140k-$180k",
    tags: ["TypeScript", "Platform"],
    status: "applied",
    columnName: "Applied",
  },
  {
    company: "Stripe",
    position: "Full Stack Engineer",
    location: "Bengaluru",
    salary: "$120k-$155k",
    tags: ["API", "Payments"],
    status: "interviewing",
    columnName: "Interviewing",
  },
  {
    company: "Notion",
    position: "Product Engineer",
    location: "Hybrid",
    salary: "$125k-$160k",
    tags: ["Product", "UX"],
    status: "offer",
    columnName: "Offer",
  },
  {
    company: "Atlassian",
    position: "Backend Engineer",
    location: "Remote",
    salary: "$115k-$145k",
    tags: ["Node.js", "Distributed Systems"],
    status: "rejected",
    columnName: "Rejected",
  },
];

export async function initializeUserBoard(userId: string) {
  try {
    await connectDB();

    // Check if board already exists
    const existingBoard = await Board.findOne({ userId, name: "Job Hunt" });

    if (existingBoard) {
      return existingBoard;
    }

    // Create the board
    const board = await Board.create({
      name: "Job Hunt",
      userId,
      columns: [],
    });

    // Create default columns
    const columns = await Promise.all(
      DEFAULT_COLUMNS.map((col) =>
        Column.create({
          name: col.name,
          order: col.order,
          boardId: board._id,
          jobApplications: [],
        })
      )
    );

    const columnsByName = new Map(columns.map((col) => [col.name, col]));

    const sampleJobs = await Promise.all(
      SAMPLE_APPLICATIONS.map((job, index) => {
        const targetColumn = columnsByName.get(job.columnName);
        if (!targetColumn) {
          return null;
        }

        return JobApplication.create({
          company: job.company,
          position: job.position,
          location: job.location,
          salary: job.salary,
          tags: job.tags,
          status: job.status,
          columnId: targetColumn._id,
          boardId: board._id,
          userId,
          order: index * 100,
        });
      })
    );

    for (const job of sampleJobs) {
      if (!job) continue;
      const targetColumn = columns.find(
        (column) => column._id.toString() === job.columnId.toString()
      );

      if (targetColumn) {
        targetColumn.jobApplications.push(job._id);
      }
    }

    await Promise.all(columns.map((column) => column.save()));

    // Update the board with the new column IDs
    board.columns = columns.map((col) => col._id);
    await board.save();

    return board;
  } catch (err) {
    throw err;
  }
}
