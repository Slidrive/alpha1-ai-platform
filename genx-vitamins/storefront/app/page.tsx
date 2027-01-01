import type { Metadata } from "next";
import Link from "next/link";
import { Dumbbell } from "@/components/GymArt";
import LogoReveal from "@/components/LogoReveal";

export const metadata: Metadata = { title: { absolute: "Gen X Vitamins and Fitness" } };

export default function FrontPage() {
  return (
    <>
      <section className="doors">
        <h1 className="doors-title font-display font-bold">Natural health and fitness, all in one place.</h1>
        <div className="doors-logo"><LogoReveal className="w-full" /></div>
        <Link href="/vitamins" className="door door-left">
          <span className="door-art" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/products/daily.webp" alt="" width={536} height={1000} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/products/women.webp" alt="" width={536} height={1000} />
          </span>
          <span className="door-text">
            <span className="block font-display text-3xl font-bold text-white xl:text-4xl">Gen X Vitamins</span>
            <span className="mt-1 block text-lg">Supplements, clothes and gear.</span>
            <span className="btn btn-lime mt-4">Shop vitamins</span>
          </span>
        </Link>
        <Link href="/fitness" className="door door-right">
          <span className="door-art" aria-hidden="true"><Dumbbell /></span>
          <span className="door-text">
            <span className="block font-display text-3xl font-bold text-white xl:text-4xl">Gen X Fitness</span>
            <span className="mt-1 block text-lg">The online gym. Coming soon.</span>
            <span className="btn btn-line mt-4">Take a peek</span>
          </span>
        </Link>
      </section>
      <div className="edge" />
      <section className="container-x grid gap-8 pt-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <h2 className="font-display text-4xl font-bold sm:text-5xl">Don&apos;t make a resolution. Make a plan.</h2>
          <p className="mt-4 max-w-xl text-xl text-steel">Pick your products, pick one, three or six months, and see the whole price before you start.</p>
          <Link href="/program" className="btn btn-lime mt-7 text-lg">See what it costs</Link>
        </div>
        <ul className="space-y-5 text-lg">
          <li className="border-l-4 border-sky pl-4"><b className="text-white">Read the whole label first.</b> Every ingredient and amount is posted before a product goes on sale.</li>
          <li className="border-l-4 border-sky pl-4"><b className="text-white">It ends when it ends.</b> When a program is over, we ask before starting another.</li>
          <li className="border-l-4 border-sky pl-4"><b className="text-white">For anybody.</b> Gen X is the name and the attitude, not an age limit.</li>
        </ul>
      </section>
    </>
  );
}
