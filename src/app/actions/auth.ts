"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { makeReferralCode } from "@/lib/wallet";
import { getSettings } from "@/lib/settings";

type S = { error?: string } | null;

const safeNext = (n: FormDataEntryValue | null) => {
  const s = String(n || "/account");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/account";
};

export async function login(_: S, fd: FormData): Promise<S> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const u = await db.user.findUnique({ where: { email } });
  if (!u || !(await verifyPassword(password, u.password))) return { error: "Invalid email or password" };
  await createSession({ uid: u.id, role: u.role, name: u.name });
  redirect(safeNext(fd.get("next")));
}

const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function register(_: S, fd: FormData): Promise<S> {
  const r = RegisterSchema.safeParse(Object.fromEntries(fd));
  if (!r.success) return { error: r.error.issues[0].message };
  if (await db.user.findUnique({ where: { email: r.data.email } })) return { error: "An account with this email already exists" };
  const refCode = String(fd.get("ref") || "").trim().toUpperCase();
  const referrer = refCode ? await db.user.findUnique({ where: { referralCode: refCode } }) : null;
  if (refCode && !referrer) return { error: "That referral code isn't valid" };
  const st = await getSettings();
  const bonus = referrer && st.referralEnabled ? st.refereeBonus : 0;
  const u = await db.user.create({ data: {
    ...r.data, password: await hashPassword(r.data.password), referralCode: await makeReferralCode(r.data.name),
    referredById: referrer?.id, walletBalance: bonus,
    ...(bonus ? { walletTx: { create: { amount: bonus, type: "SIGNUP_BONUS", note: `Welcome bonus — referred by ${referrer!.name}` } } } : {}),
  } });
  await createSession({ uid: u.id, role: u.role, name: u.name });
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

/** Admin panel sign-in: only ADMIN accounts may enter. */
export async function adminLogin(_: S, fd: FormData): Promise<S> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const u = await db.user.findUnique({ where: { email } });
  if (!u || !(await verifyPassword(password, u.password))) return { error: "Invalid email or password" };
  if (u.role !== "ADMIN") return { error: "This account does not have admin access" };
  await createSession({ uid: u.id, role: u.role, name: u.name });
  const next = String(fd.get("next") || "/admin");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function adminLogout() {
  await destroySession();
  redirect("/admin/login");
}
