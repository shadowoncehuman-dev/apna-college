import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-7 text-center sm:flex-row sm:px-7 sm:text-left">
        <a href="/" className="brand-lockup" aria-label="Apna College home">
          <img src="/zxkai-trms-logo.svg" alt="" width={42} height={42} loading="lazy" />
          <span>
            <span className="brand-name block">Apna College</span>
            <span className="brand-subtitle block">Course library</span>
          </span>
        </a>
        <p className="max-w-sm text-xs leading-relaxed text-[#77766f]">
          An independent learning portal. Course content belongs to its respective owners.
        </p>
        <span className="nav-link inline-flex items-center gap-1.5">
          Made for learners <Heart className="h-3.5 w-3.5 text-[#6258e8]" />
        </span>
      </div>
    </footer>
  );
}
