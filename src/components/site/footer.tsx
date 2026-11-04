import { ArrowUpRight, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-7 text-center sm:flex-row sm:px-7 sm:text-left">
        <a href="/" className="brand-lockup" aria-label="Zxkai TRMS home">
          <img src="/zxkai-trms-logo.svg" alt="" width={42} height={42} loading="lazy" />
          <span>
            <span className="brand-name block">zxkai</span>
            <span className="brand-subtitle block">TRMS · Learning studio</span>
          </span>
        </a>
        <p className="max-w-sm text-xs leading-relaxed text-[#77766f]">
          An independent learning portal. Course content belongs to its respective owners.
        </p>
        <a
          href="https://github.com/ARCH-DEMON-2009/apna-college"
          target="_blank"
          rel="noreferrer"
          className="nav-link inline-flex items-center gap-1.5"
        >
          Built with <Heart className="h-3.5 w-3.5 text-[#6258e8]" /> by Zxkai TRMS
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}
