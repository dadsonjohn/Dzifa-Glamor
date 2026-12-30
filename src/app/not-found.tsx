import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center">
      <p className="font-display text-[7rem] leading-none text-gold/40">404</p>
      <h1 className="mt-2 font-display text-4xl font-light">
        That piece has left the rack.
      </h1>
      <p className="mt-3 text-[13.5px] text-obsidian/55">
        The page you tried doesn&rsquo;t exist — but fifteen signature looks are one
        click away.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/#collection"
          className="rounded-full bg-obsidian px-6 py-3.5 text-[10.5px] font-bold tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-gold hover:text-obsidian"
        >
          Shop the edit
        </Link>
        <Link
          href="/shop"
          className="rounded-full border border-obsidian/25 px-6 py-3.5 text-[10.5px] font-bold tracking-[0.2em] uppercase transition-colors hover:bg-obsidian hover:text-ivory"
        >
          All pieces
        </Link>
      </div>
    </div>
  );
}
