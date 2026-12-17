import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import AddressBook from "@/components/AddressBook";

export const metadata = { title: "Saved addresses" };

export default async function Addresses() {
  const u = await requireUser("/account/addresses");
  const list = await db.address.findMany({ where: { userId: u.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return <AddressBook list={list} defaults={{ fullName: u.name, phone: u.phone ?? "" }} />;
}
