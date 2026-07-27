import Link from "next/link";

export function ResultsHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="mb-8 rounded-[2rem] bg-ink px-6 py-8 text-cream sm:px-10 sm:py-10">
      <Link href="/" className="text-xs font-bold text-stone-400 hover:text-white">← Back to discovery</Link>
      <p className="eyebrow mt-8 text-saffron-300">{eyebrow}</p>
      <h1 className="mt-2 max-w-3xl font-display text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-300">{description}</p>
    </header>
  );
}
