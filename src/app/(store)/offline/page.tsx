import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata = { title: "You're offline", robots: { index: false } };

export default function Offline() {
  return (
    <div className="container-x flex flex-col items-center gap-3 py-24 text-center">
      <WifiOff className="size-12 text-zinc-400" aria-hidden />
      <h1 className="text-2xl font-bold">You&apos;re offline</h1>
      <p className="text-zinc-600">Check your internet connection. Pages you visited recently are still available.</p>
      <Link href="/" className="btn-primary">Try again</Link>
    </div>
  );
}
