import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Swipecart Admin" }, robots: { index: false, follow: false } };

/** Backend panel: its own shell, no storefront header/footer, no visitor tracking. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const liveSince = new Date(Date.now() - 5 * 60_000);
  const [orders, enquiries, reviews, lowStock, live] = await Promise.all([
    db.order.count({ where: { status: { in: ["PLACED", "CONFIRMED"] } } }),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.review.count({ where: { isApproved: false } }),
    db.variant.count({ where: { stock: { lte: 5 }, product: { isActive: true } } }),
    db.visitor.count({ where: { lastSeen: { gte: liveSince } } }),
  ]);
  return (
    <AdminShell user={{ name: user.name, email: user.email }} badges={{ orders, enquiries, reviews, lowStock }} live={live}>
      {children}
    </AdminShell>
  );
}
