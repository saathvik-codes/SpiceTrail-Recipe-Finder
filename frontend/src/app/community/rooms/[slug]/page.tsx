import Link from "next/link";
import { notFound } from "next/navigation";
import { communityBoards, communityJams, findCommunityJam, getDailyFoodFacts, getDailyWorldPulse } from "@/lib/community";

export const dynamic = "force-dynamic";

type RoomPageProps = {
  params: Promise<{ slug: string }>;
};

const sampleThreads = [
  {
    author: "Asha",
    title: "I tried a 70% rice cook before dum and the grains stayed separate.",
    replies: "24 replies",
  },
  {
    author: "Mateo",
    title: "What is the one spice you bloom separately instead of mixing into the base?",
    replies: "17 replies",
  },
  {
    author: "Nadia",
    title: "Posting my weekend test plate with notes on timing, heat, and texture.",
    replies: "31 replies",
  },
];

export async function generateStaticParams() {
  return communityJams.map((jam) => ({ slug: jam.slug }));
}

export default async function CommunityRoomPage({ params }: RoomPageProps) {
  const { slug } = await params;
  const jam = findCommunityJam(slug);
  const facts = getDailyFoodFacts(new Date(), 2);
  const pulse = getDailyWorldPulse(new Date(), 2);

  if (!jam) notFound();

  return (
    <div className="pb-8">
      <Link href="/community#jams" className="text-sm font-bold text-paprika-600 hover:text-paprika-800">
        Back to community
      </Link>

      <section className="room-hero mt-5 overflow-hidden rounded-[2rem] bg-ink p-5 text-cream shadow-soft sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
          <div>
            <p className="eyebrow text-saffron-300">{jam.theme}</p>
            <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{jam.title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-stone-300">{jam.roomBrief}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-[0.12em] text-stone-300">
              <span className="rounded-full border border-white/20 px-3 py-2">{jam.schedule}</span>
              <span className="rounded-full border border-white/20 px-3 py-2">{jam.members}</span>
              <span className="rounded-full border border-white/20 px-3 py-2">Live room</span>
            </div>
          </div>
          <aside className="rounded-3xl bg-cream p-5 text-ink">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-paprika-600">Room starter</p>
            <p className="mt-3 font-display text-2xl leading-tight">{jam.prompt}</p>
          </aside>
        </div>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <article className="rounded-3xl border border-stone-200 bg-white p-5">
            <p className="eyebrow text-paprika-600">Start a post</p>
            <label htmlFor="room-post-title" className="mt-4 block text-sm font-bold text-ink">What are you cooking or testing?</label>
            <input id="room-post-title" className="mt-2 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-paprika-600" placeholder="Example: My dum timing changed everything" />
            <label htmlFor="room-post-body" className="mt-4 block text-sm font-bold text-ink">Notes, question, or result</label>
            <textarea id="room-post-body" rows={5} className="mt-2 w-full resize-none rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-paprika-600" placeholder="Share ratios, ingredients, timing, photos you plan to add, or what you want others to compare." />
            <button className="mt-4 rounded-full bg-paprika-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-paprika-700">
              Post to room
            </button>
          </article>

          <div className="grid gap-3">
            {sampleThreads.map((thread) => (
              <article key={thread.title} className="rounded-3xl border border-stone-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-stone-400">Posted by {thread.author}</p>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">{thread.replies}</span>
                </div>
                <h2 className="mt-3 font-display text-2xl leading-tight text-ink">{thread.title}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {jam.starterQuestions.slice(0, 2).map((question) => (
                    <span key={question} className="rounded-full border border-stone-200 px-3 py-1 text-xs font-semibold text-stone-600">{question}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="eyebrow text-paprika-600">Today in food</p>
            <div className="mt-4 grid gap-3">
              {pulse.map((item) => (
                <article key={item.headline} className="rounded-2xl bg-stone-100 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-stone-500">{item.region}</p>
                  <h2 className="mt-2 font-display text-xl leading-tight text-ink">{item.headline}</h2>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="eyebrow text-paprika-600">Interesting facts</p>
            <div className="mt-4 grid gap-3">
              {facts.map((fact) => (
                <article key={fact.title}>
                  <h2 className="font-display text-xl leading-tight text-ink">{fact.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-stone-600">{fact.place}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="eyebrow text-paprika-600">Other boards</p>
            <div className="mt-4 grid gap-2">
              {communityBoards.map((board) => (
                <Link key={board.title} href="/community" className="rounded-2xl border border-stone-200 px-4 py-3 text-sm font-bold text-ink transition hover:border-paprika-300 hover:text-paprika-700">
                  {board.title}
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </div>
  );
}
