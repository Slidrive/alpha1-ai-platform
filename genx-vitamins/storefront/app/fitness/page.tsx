import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ClassPeek from "@/components/ClassPeek";
import EmailSignup from "@/components/EmailSignup";
import { Dumbbell } from "@/components/GymArt";

export const metadata: Metadata = { title: "Gen X Fitness, coming soon", description: "Follow-along workouts at home or on the road. Coming soon." };
export const dynamic = "force-dynamic";

const LATER = [
  { h: "AI Dressing Room", p: "Try our clothes on your own photo. Free, whether you buy or not. Your photo is used once, then it's gone." },
  { h: "Food plans", p: "Lose, gain or stay where you are, built around your allergies and what you like to eat." },
  { h: "Learn the move", p: "Proper form and stretches, taught by certified people, with an easier and a harder version." },
  { h: "Level up", p: "Finish your plan and earn money off new gear. We reward showing up, never the number on a scale." },
];

export default function FitnessPage() {
  // When the real gym opens, its address goes in FITNESS_URL and this page sends people there.
  const url = process.env.FITNESS_URL;
  if (url?.startsWith("https://")) redirect(url);
  return (
    <>
      <section className="gym-hero">
        <div className="container-x grid items-center gap-6 py-12 lg:min-h-[560px] lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-block bg-lime px-4 py-1 font-display text-lg font-bold text-ink">Coming soon</p>
            <h1 className="mt-5 font-display text-[2.6rem] font-bold sm:text-6xl">A gym that comes to you.</h1>
            <p className="mb-7 mt-4 max-w-lg text-xl text-steel">Follow-along workouts at home or on the road, with little or no equipment. Get one email when the doors open.</p>
            <EmailSignup list="fitness" button="Tell me when it opens" />
          </div>
          <Dumbbell className="mx-auto w-full max-w-[520px]" />
        </div>
      </section>
      <div className="edge" />
      <section className="container-x pt-20"><ClassPeek /></section>
      <section className="carbon mt-24 py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="font-display text-4xl font-bold sm:text-5xl">What we&apos;re building next</h2>
          <dl className="grid gap-8 sm:grid-cols-2">{LATER.map((x) => <div key={x.h}><dt className="font-display text-2xl font-bold text-lime">{x.h}</dt><dd className="mt-1">{x.p}</dd></div>)}</dl>
        </div>
      </section>
      <section className="container-x pt-20">
        <h2 className="font-display text-3xl font-bold">The store is next door</h2>
        <p className="mt-2 text-lg text-steel">Supplements, clothes and gear from Gen X Vitamins.</p>
        <Link href="/vitamins" className="btn btn-line mt-5">Go to the store</Link>
      </section>
    </>
  );
}
