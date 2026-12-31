import type { Metadata } from "next";
import Link from "next/link";
import { XMark } from "@/components/Brand";

export const metadata: Metadata = { title: "About" };

const TRICKS = [
  { h: "Underdosing", p: "The study used one amount. The bottle has a fraction of it. The label still says “supports healthy function.”" },
  { h: "Proprietary blends", p: "Fifteen ingredients, one combined weight. You never find out how much of anything you're taking." },
  { h: "Subscription traps", p: "Easy to start, a 40-minute phone call to stop." },
];

export default function AboutPage() {
  return (
    <article className="container-x grid gap-12 pt-14 lg:grid-cols-[1.5fr_1fr]">
      <div className="max-w-2xl text-lg">
        <h1 className="font-display text-5xl font-bold sm:text-6xl">We built the brand we wanted to buy from.</h1>
        <p className="mt-6 text-xl">We got tired of paying for packaging, mystery blends and influencer markups. Here are the three tricks we&apos;re done with.</p>
        <dl className="mt-8 space-y-6">
          {TRICKS.map((t) => (
            <div key={t.h}><dt className="font-display text-2xl font-bold text-sky">{t.h}</dt><dd className="mt-1">{t.p}</dd></div>
          ))}
        </dl>
        <h2 className="mt-12 font-display text-3xl font-bold">Our deal</h2>
        <p className="mt-3">Every ingredient and amount is posted before you buy. No proprietary blends. If you want monthly delivery, you can stop it without talking to anyone.</p>
        <h2 className="mt-12 font-display text-3xl font-bold">Why “Gen X”?</h2>
        <p className="mt-3">Because the wellness industry spent a decade ignoring us, then showed up with pastel pink and “your journey.” We don&apos;t want a journey. We want a protein shake that doesn&apos;t taste like cake, and a company that remembers the Cold War.</p>
        <p className="mt-3">Gen X is our name and our attitude, not an age limit. Whatever year you were born, you&apos;re welcome here.</p>
        <Link href="/shop" className="btn btn-lime mt-8">Shop everything</Link>
      </div>
      <div className="stage hidden min-h-[420px] self-start lg:grid"><XMark className="w-3/4" /></div>
    </article>
  );
}
