import { Briefcase, Ghost } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";

export default function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white ">
      <div className="container mx-auto flex h-16 items-center p-4 justify-between">
        <Link
          href="/"
          className="flex item-center gap-2 text-xl font-semibold text-primary"
        >
          <Briefcase className="mr-2 h-6 w-6" />
          Job Tracker
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/sign-in"
            className="ml-auto text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <Button variant="ghost" className="text-gray-700 hover:text-black cursor-pointer">
              Login
            </Button>
          </Link>
          <Link
            href="/sign-up"
            className="ml-auto text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <Button className="bg-primary hover:bg-primary/90 cursor-pointer">
              Start for Free
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
