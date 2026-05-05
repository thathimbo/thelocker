import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

type ShootSession = {
  id: string;
  shoot_date: string;
  shoot_location: string;
  description: string;
  status: string;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: sessions, error } = await supabase
    .from("shoot_sessions")
    .select("id, shoot_date, shoot_location, description, status")
    .eq("creator_id", user.id)
    .order("shoot_date", { ascending: false });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-5xl">Producer Dashboard</h1>
        <Link
          href="/dashboard/new"
          className="brutal-btn bg-kelly px-5 py-3 font-bold text-white hover:bg-kelly-hover"
        >
          New Shoot
        </Link>
      </div>

      {error ? (
        <p className="brutal-card p-4 text-xs">{error.message}</p>
      ) : null}

      <section className="grid gap-6 sm:grid-cols-2">
        {(sessions as ShootSession[] | null)?.map((session) => (
          <article key={session.id} className="brutal-card bg-steel p-5">
            <p className="text-xs">Shoot Date: {session.shoot_date}</p>
            <h2 className="mt-2 text-2xl">{session.shoot_location}</h2>
            <p className="mt-3 text-xs leading-6">
              {session.description || "No description provided."}
            </p>
            <p className="mt-4 text-xs font-bold">Status: {session.status}</p>
            <Link
              href={`/intake/${session.id}`}
              className="mt-4 inline-block border-4 border-black bg-white px-3 py-2 text-xs font-bold"
            >
              Open Intake Link
            </Link>
          </article>
        ))}
      </section>

      {!sessions?.length ? (
        <p className="brutal-card p-4 text-xs">
          No shoots yet. Create your first compliance session.
        </p>
      ) : null}
    </main>
  );
}
