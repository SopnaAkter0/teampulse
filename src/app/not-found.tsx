import Link from "next/link";
import { btn, Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center gap-5 rounded-[28px] bg-panel p-10 text-center">
        <Logo />
        <h1 className="m-0 text-3xl font-extrabold tracking-tight">We couldn&apos;t find that page</h1>
        <p className="m-0 text-muted">The project may have been deleted, or the link is wrong.</p>
        <Link href="/dashboard" className={btn.dark}>Go to dashboard</Link>
      </div>
    </div>
  );
}
