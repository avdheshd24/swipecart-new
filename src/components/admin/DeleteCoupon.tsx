"use client";
import { deleteCoupon } from "@/app/actions/admin";
export default function DeleteCoupon({ id }: { id: string }) {
  return <button onClick={() => confirm("Delete coupon?") && deleteCoupon(id)} className="font-semibold text-rose-600">Delete</button>;
}
