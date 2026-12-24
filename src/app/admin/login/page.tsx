import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin";
import { configured } from "@/lib/updates";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  denied: "This email is not authorised for Owner Dashboard access.",
  link: "That sign-in link has expired or was already used. Please request a new one.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");
  const sp = await searchParams;
  const notice = sp.e ? ERRORS[sp.e] : undefined;
  return <LoginForm dbReady={configured()} notice={notice} />;
}
