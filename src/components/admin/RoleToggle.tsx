"use client";
import { setUserRole } from "@/app/actions/admin";
export default function RoleToggle({ id, role }: { id: string; role: string }) {
  return (
    <select defaultValue={role} onChange={(e) => confirm(`Change role to ${e.target.value}?`) ? setUserRole(id, e.target.value as "ADMIN" | "CUSTOMER") : (e.target.value = role)} className="input w-auto py-1 text-xs">
      <option value="CUSTOMER">Customer</option><option value="ADMIN">Admin</option>
    </select>
  );
}
