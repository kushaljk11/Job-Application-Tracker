"use client";

import { Briefcase, Ghost } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
import { getSession, signOut } from "@/lib/auth/auth";
import {
  DropdownMenu,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./ui/dropdown-menu";
import SignOutBtn from "./sign-out-btn";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { useSession } from "@/lib/auth/auth-client";

export default function Navbar() {
  // const session = await getSession();
  const { data: session } = useSession();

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
          {session?.user ? (
            <>
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  className="text-gray-700 hover:text-black"
                >
                  Dashboard
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary text-white">
                        {session.user.name?.substring(0, 1).toUpperCase() ||
                          "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div>
                      <p className="text-sm font-medium leading-none">{session.user.name}</p>
                      <p className="text-sm font-medium leading-none">{session.user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                    <SignOutBtn />
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="ml-auto text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                <Button
                  variant="ghost"
                  className="text-gray-700 hover:text-black cursor-pointer"
                >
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
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
