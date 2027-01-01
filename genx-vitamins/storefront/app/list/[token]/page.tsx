import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LISTS, confirmToken, findToken, leave } from "@/lib/waitlist";

export const metadata: Metadata = { title: "Your list", robots: { index: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

// Buttons, not automatic: email scanners open links by themselves.
async function answer(f: FormData) {
  "use server";
  const token = String(f.get("token"));
  if (f.get("do") === "leave") leave(token);
  else confirmToken(token);
  redirect(`/list/${token}`);
}

export default async function ListPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = findToken(token);
  return (
    <section className="container-x min-h-[50vh] pt-14">
      <h1 className="font-display text-5xl font-bold">{!row ? "You're not on this list." : row.confirmed ? "You're on the list." : "Want in?"}</h1>
      <p className="mt-4 max-w-xl text-xl text-steel">
        {!row ? "We don't have your address here. If you just left, it's erased."
          : row.confirmed ? `We'll email you about one thing: ${LISTS[row.list]}.` : `Confirm and we'll email you about: ${LISTS[row.list]}.`}
      </p>
      {row ? (
        <form action={answer} className="mt-8 flex flex-wrap gap-3">
          <input type="hidden" name="token" value={token} />
          {!row.confirmed && <button name="do" value="join" className="btn btn-lime">Yes, add me</button>}
          <button name="do" value="leave" className="btn btn-line">Leave and erase my email</button>
        </form>
      ) : <Link href="/" className="btn btn-lime mt-8">Go to the front page</Link>}
    </section>
  );
}
