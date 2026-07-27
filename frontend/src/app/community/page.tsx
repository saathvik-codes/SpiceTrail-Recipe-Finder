import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { communityBoards, communityJams, foodBlogs, getDailyFoodFacts, getDailyWorldPulse } from "@/lib/community";

export const dynamic = "force-dynamic";

export default function CommunityPage() {
  const leadBlog = foodBlogs[0];
  const sideBlogs = foodBlogs.slice(1);
  const todaysFacts = getDailyFoodFacts();
  const todaysPulse = getDailyWorldPulse();
  const todayLabel = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date());

  return (
    <div className="community-page">
      <section className="community-hero overflow-hidden rounded-[2rem] px-5 py-8 text-cream shadow-soft sm:px-8 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.65fr)] lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow text-saffron-300">Community table</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.02] sm:text-5xl lg:text-6xl">
              Food stories, today&apos;s facts, and rooms where cooks can jam.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-stone-200 sm:text-base">
              Read culture-rich food blogs, collect tiny facts worth remembering, and jump into recipe conversations with people who cook like the kitchen is a shared map.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="#jams" className="rounded-full bg-cream px-5 py-3 text-sm font-bold text-ink transition hover:bg-white">
                Join a jam
              </Link>
              <Link href="#facts" className="rounded-full border border-white/35 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                Read facts
              </Link>
            </div>
          </div>
          <div className="community-stack" aria-label="Live community highlights">
            {communityJams.map((jam, index) => (
              <article key={jam.title} className="community-ticket" style={{ "--ticket-offset": `${index * 1.3}rem` } as CSSProperties}>
                <p>{jam.theme}</p>
                <h2>{jam.title}</h2>
                <span>{jam.members}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10 rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-paprika-600">World food pulse</p>
            <h2 className="mt-1 font-display text-3xl text-ink">Live-style community signals</h2>
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-stone-400">Refreshes daily</span>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {todaysPulse.map((pulse) => (
            <article key={pulse.headline} className="pulse-card rounded-3xl border border-stone-200 p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-paprika-600">{pulse.region}</span>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">{pulse.tag}</span>
              </div>
              <h3 className="mt-4 font-display text-2xl leading-tight text-ink">{pulse.headline}</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600">{pulse.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <Link href={`/community#${leadBlog.slug}`} className="group block">
          <article id={leadBlog.slug} className="overflow-hidden rounded-3xl bg-white shadow-soft">
            <div className="relative aspect-[16/9] bg-stone-200">
              <Image src={leadBlog.image} alt="" fill className="object-cover transition duration-700 group-hover:scale-[1.03]" sizes="(max-width: 1024px) 100vw, 66vw" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.14em]">{leadBlog.region}</p>
                <h2 className="mt-2 font-display text-3xl leading-tight">{leadBlog.title}</h2>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-sm leading-6 text-stone-600">{leadBlog.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-paprika-600">{leadBlog.readTime}</span>
                {leadBlog.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">{tag}</span>
                ))}
              </div>
            </div>
          </article>
        </Link>

        <div className="grid gap-4">
          {sideBlogs.map((blog) => (
            <article key={blog.slug} id={blog.slug} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 rounded-3xl bg-white p-3 shadow-sm">
              <div className="relative min-h-32 overflow-hidden rounded-2xl bg-stone-200">
                <Image src={blog.image} alt="" fill className="object-cover" sizes="112px" />
              </div>
              <div className="py-1 pr-2">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-paprika-600">{blog.region}</p>
                <h2 className="mt-2 font-display text-xl leading-tight text-ink">{blog.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-5 text-stone-600">{blog.summary}</p>
                <p className="mt-3 text-xs font-bold text-stone-400">{blog.readTime}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="facts" className="mt-12 scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-paprika-600">Today&apos;s interesting facts</p>
            <h2 className="mt-1 font-display text-3xl text-ink">Fresh food facts for {todayLabel}</h2>
          </div>
          <span className="text-xs font-semibold text-stone-500">Daily rotation from SpiceTrail&apos;s world kitchen desk</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {todaysFacts.map((fact) => (
            <article key={fact.title} className="fact-card rounded-3xl border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-stone-400">{fact.place}</p>
                <span className="rounded-full bg-paprika-50 px-3 py-1 text-[0.68rem] font-bold text-paprika-700">{fact.signal}</span>
              </div>
              <h3 className="mt-3 font-display text-xl leading-tight text-ink">{fact.title}</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600">{fact.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="jams" className="mt-12 scroll-mt-24">
        <div className="mb-5">
          <p className="eyebrow text-paprika-600">Cook together</p>
          <h2 className="mt-1 font-display text-3xl text-ink">Community jams</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {communityJams.map((jam) => (
            <article key={jam.title} className="rounded-3xl bg-ink p-5 text-cream">
              <div className="flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-[0.12em] text-saffron-300">
                <span>{jam.schedule}</span>
                <span>{jam.members}</span>
              </div>
              <h3 className="mt-5 font-display text-2xl leading-tight">{jam.title}</h3>
              <p className="mt-3 text-sm leading-6 text-stone-300">{jam.prompt}</p>
              <Link href={`/community/rooms/${jam.slug}`} className="mt-5 inline-flex rounded-full bg-paprika-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-paprika-700">
                Open room
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 pb-8">
        <div className="mb-5">
          <p className="eyebrow text-paprika-600">Discussion boards</p>
          <h2 className="mt-1 font-display text-3xl text-ink">Places to ask, share, and compare</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {communityBoards.map((board) => (
            <article key={board.title} className="board-card rounded-3xl border border-stone-200 bg-white p-5" style={{ "--board-accent": board.accent } as CSSProperties}>
              <div className="h-2 w-12 rounded-full bg-[var(--board-accent)]" />
              <h3 className="mt-5 font-display text-2xl text-ink">{board.title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{board.description}</p>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-stone-400">{board.posts}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
