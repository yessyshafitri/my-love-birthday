import { redirect } from "next/navigation";
import { getRole } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getRole()) redirect("/");
  return <LoginForm />;
}
