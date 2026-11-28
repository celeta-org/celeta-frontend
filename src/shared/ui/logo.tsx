import Link from 'next/link';

/** Wordmark: o "c" inicial ganha uma tarja, a marca da triagem cega. */
export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-tinta">
      <span aria-hidden className="tarja h-[0.55em] w-[1.1em] rounded-[3px] bg-azul" />
      celeta
    </Link>
  );
}
