import { redirect } from "next/navigation";

// No auth yet: the entry point is the sign-in screen.
export default function Home() {
  redirect("/sign-in");
}
