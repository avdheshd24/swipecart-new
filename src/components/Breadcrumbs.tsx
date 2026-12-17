import Link from "next/link";
import { ChevronRight } from "lucide-react";
export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-zinc-500">
      <Link href="/" className="hover:text-zinc-900">Home</Link>
      {items.map((i) => <span key={i.href} className="flex items-center gap-1"><ChevronRight className="size-3" /><Link href={i.href} className="hover:text-zinc-900">{i.name}</Link></span>)}
    </nav>
  );
}
