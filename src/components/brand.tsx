import Link from "next/link";

export function Brand({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link aria-label="Our Little Corner home" className={`brand${compact ? " brand-compact" : ""}`} href={href}>
      <span aria-hidden="true" className="brand-mark">
        <span />
        <span />
      </span>
      <span className="brand-words">
        <span>our little</span>
        <strong>corner</strong>
      </span>
    </Link>
  );
}
