import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
export const metadata: Metadata = { title: "Create account" };
export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string; ref?: string }> }) {
  const sp = await searchParams;
  return <AuthForm mode="register" next={sp.next ?? "/account"} refCode={sp.ref?.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20)} />;
}
