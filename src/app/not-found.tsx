import Link from "next/link";
import Logo from "@/components/Logo";
export default function NotFound() {
  return (
    <div className="container-x flex min-h-screen flex-col items-center justify-center gap-3 py-24 text-center">
      <Link href="/" className="mb-6" aria-label="Swipecart home"><Logo className="h-12 w-auto" /></Link>
      <p className="text-6xl font-bold text-brand-600">404</p>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-zinc-600">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
      <div className="flex gap-2"><Link href="/" className="btn-primary">Go home</Link><Link href="/shop" className="btn-outline">Shop all</Link></div>
    </div>
  );
}
