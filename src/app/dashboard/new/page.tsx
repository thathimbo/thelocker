import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

async function createShoot(formData: FormData) {
  "use server";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const shoot_date = String(formData.get("shoot_date") ?? "");
  const shoot_location = String(formData.get("shoot_location") ?? "");
  const description = String(formData.get("description") ?? "");

  const { error } = await supabase.from("shoot_sessions").insert({
    creator_id: user.id,
    shoot_date,
    shoot_location,
    description,
    status: "draft",
  });

  if (error) {
    throw new Error(error.message);
  }

  redirect("/dashboard");
}

export default function NewShootPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-6 py-10">
      <h1 className="text-5xl">New Shoot</h1>
      <form action={createShoot} className="brutal-card flex flex-col gap-4 p-6">
        <label className="text-xs font-bold">
          Shoot Date
          <input name="shoot_date" type="date" required className="brutal-input mt-2 w-full p-3" />
        </label>
        <label className="text-xs font-bold">
          Shoot Location
          <input name="shoot_location" type="text" required className="brutal-input mt-2 w-full p-3" />
        </label>
        <label className="text-xs font-bold">
          Description
          <textarea name="description" rows={4} className="brutal-input mt-2 w-full p-3" />
        </label>
        <button className="brutal-btn bg-kelly p-3 font-bold text-white hover:bg-kelly-hover" type="submit">
          Lock Shoot Session
        </button>
      </form>
    </main>
  );
}
