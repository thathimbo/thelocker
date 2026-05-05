import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const ctaHref = user ? "/dashboard" : "/login";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-10 px-6 py-14">
      <section className="brutal-card p-8">
        <h1 className="text-7xl leading-none tracking-tighter sm:text-8xl">
          The Locker.
        </h1>
        <p className="mt-6 max-w-3xl text-sm leading-7">
          Steel records for hardproof productions. Every shoot session,
          participant signature, and document trail is logged, stamped, and
          instantly retrievable so compliance does not collapse under chaos.
        </p>
      </section>
      <Link
        href={ctaHref}
        className="brutal-btn inline-flex w-fit bg-kelly px-8 py-5 text-2xl font-bold text-white hover:bg-kelly-hover"
      >
        Crack The Locker
      </Link>
    </main>
  );
}
