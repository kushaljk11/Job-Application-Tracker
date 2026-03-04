"use client";

import { signOut } from "@/lib/auth/auth-client";
import { DropdownMenuItem } from "./ui/dropdown-menu";
import { useRouter } from "next/navigation";

export default function SignOutBtn() {
  const router = useRouter();
  return (
    <DropdownMenuItem
      onClick={async () => {
        const res = await signOut();
        if (res.data) {
          router.push("/sign-in");
        } else {
          console.error("Failed to sign out");
        }
      }}
    >
      Log Out
    </DropdownMenuItem>
  );
}
