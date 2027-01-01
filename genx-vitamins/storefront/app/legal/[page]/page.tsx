import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL } from "@/lib/legal";

type Props = { params: Promise<{ page: string }> };
export const generateStaticParams = () => Object.keys(LEGAL).map((page) => ({ page }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: LEGAL[(await params).page]?.title, robots: { index: false } };
}

export default async function LegalPage({ params }: Props) {
  const doc = LEGAL[(await params).page];
  if (!doc) notFound();
  return (
    <article className="container-x pt-14">
      <div className="max-w-2xl">
        <h1 className="font-display text-5xl font-bold">{doc.title}</h1>
        <p className="mt-5 border-l-4 border-amber pl-4 text-amber">Draft. An attorney hasn&apos;t approved this yet, and the store isn&apos;t open.</p>
        {doc.parts.map(([h, ...ps]) => <section key={h} className="mt-8"><h2 className="font-display text-2xl font-bold">{h}</h2>{ps.map((p) => <p key={p} className="mt-2 text-lg">{p}</p>)}</section>)}
        <p className="mt-10">Questions? <Link href="/contact" className="link">Write to us</Link>.</p>
      </div>
    </article>
  );
}
