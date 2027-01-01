import type { Metadata } from "next";
import ProgramBuilder from "@/components/ProgramBuilder";
import { catalog } from "@/lib/catalog";
import { canSubscribe } from "@/lib/products";

export const metadata: Metadata = { title: "Make a plan", description: "Pick your products and see the whole price of a one, three or six month program." };
export const dynamic = "force-dynamic";

export default function ProgramPage() {
  return (
    <section className="container-x pt-12">
      <h1 className="max-w-3xl font-display text-[2.6rem] font-bold sm:text-6xl">Don&apos;t make a resolution. Make a plan.</h1>
      <p className="mb-12 mt-4 max-w-2xl text-xl text-steel">Build a monthly box and see what the whole program costs before you start. Prices can change until we open.</p>
      <ProgramBuilder products={catalog().filter(canSubscribe)} />
    </section>
  );
}
