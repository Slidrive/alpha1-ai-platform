import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x min-h-[50vh] pt-16">
      <h1 className="font-display text-5xl font-bold">We don&apos;t have that page.</h1>
      <Link href="/shop" className="btn btn-lime mt-8">Shop everything</Link>
    </section>
  );
}
