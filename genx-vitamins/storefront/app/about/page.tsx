import AdReel from "@/components/AdReel";
import Link from "next/link";

export default function AboutPage() {
  return (
    <>
      <section className="container-x pt-6">
        <AdReel
          variant="hero"
          eyebrow="The Gen X Vitamins story"
          copyFrames={[
            "Built by adults, for adults.",
            "Doses that match the studies. Not the ads.",
          ]}
          subhead="We got tired of paying for packaging, proprietary blends, and influencer markups. So we built the brand we wanted to buy from."
          cta={{ label: "Shop the stack", href: "/shop" }}
          accentHex="#C6FF3D"
          bottleHue="#1a1a1e"
        />
      </section>

      <section className="container-x mt-16 grid gap-10 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6 text-lg text-ink/85">
          <p>
            Here's what you already know. The supplement industry is built on three tricks:
          </p>
          <ol className="list-decimal space-y-3 pl-6">
            <li>
              <strong>Underdosing.</strong> The clinical trial used 2,100mg. The bottle has
              300mg. The label says "supports healthy function." It supports the shareholders.
            </li>
            <li>
              <strong>Proprietary blends.</strong> Fifteen ingredients, one combined weight. You'll never
              know how much of anything you're actually taking. That's the point.
            </li>
            <li>
              <strong>Subscription traps.</strong> Easy to start, 40-minute phone call to cancel.
              The retention team is paid to make you cry.
            </li>
          </ol>

          <h2 className="pt-6 font-display text-3xl font-black tracking-tightest">
            So here's our deal.
          </h2>
          <ul className="space-y-3">
            <li>
              <strong>Doses from the studies.</strong> If the research used 2g, we put 2g on the
              bottle. If the research doesn't exist, we don't sell it.
            </li>
            <li>
              <strong>Every milligram on the label.</strong> No blends. No "complex." You know what
              you're paying for, down to the gram.
            </li>
            <li>
              <strong>Cancel in one click.</strong> Not one chat. Not one email. One click. It
              takes less time than pouring your coffee.
            </li>
            <li>
              <strong>Third-party tested.</strong> Every batch. The COAs are public. Look them up
              before you buy.
            </li>
          </ul>

          <h2 className="pt-6 font-display text-3xl font-black tracking-tightest">
            Why "Gen X"?
          </h2>
          <p>
            Because 40-60 year-olds have been ignored by the wellness industry for a decade. We get
            marketed to with pastel pinks and "your journey" copy. We don't want a journey. We
            want magnesium that doesn't give us a stomachache and a protein shake that doesn't
            taste like a cake. We want a company that remembers the Cold War and takes supplements
            seriously.
          </p>
          <p>Welcome home.</p>
        </div>

        <aside className="h-fit rounded-3xl border border-ink bg-ink p-6 text-bone">
          <div className="chip bg-lime text-ink">By the numbers</div>
          <ul className="mt-6 space-y-5">
            {[
              ["12", "Products in the stack"],
              ["0", "Proprietary blends"],
              ["100%", "Third-party tested"],
              ["1-click", "Subscription cancel"],
              ["4.8★", "Avg review score"],
              ["90 days", "Money-back guarantee"],
            ].map(([a, b]) => (
              <li key={b}>
                <div className="font-display text-4xl font-black text-lime">{a}</div>
                <div className="text-sm text-mist">{b}</div>
              </li>
            ))}
          </ul>
          <Link href="/shop" className="btn btn-accent mt-6 w-full">
            Shop the stack
          </Link>
        </aside>
      </section>
    </>
  );
}
