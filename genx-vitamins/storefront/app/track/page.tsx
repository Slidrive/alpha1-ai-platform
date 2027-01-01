import type { Metadata } from "next";
import Tracker from "@/components/Tracker";

export const metadata: Metadata = { title: "Track an order", robots: { index: false } };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams;
  return (
    <section className="container-x min-h-[50vh] pt-12">
      <h1 className="font-display text-5xl font-bold">Track an order</h1>
      <p className="mt-3 text-xl text-steel">See each package, cancel, or ask for a return. No account needed.</p>
      <Tracker start={typeof order === "string" ? order.slice(0, 12) : ""} />
    </section>
  );
}
