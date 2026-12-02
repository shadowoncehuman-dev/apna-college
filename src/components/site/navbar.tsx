import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Navbar() {
  return (
    <header className="site-nav">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-7">
        <Link to="/" className="brand-lockup" aria-label="Apna College home">
          <img src="/zxkai-trms-logo.svg" alt="" width={42} height={42} />
          <span>
            <span className="brand-name block">Apna College</span>
            <span className="brand-subtitle block">Course library</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 sm:flex" aria-label="Main navigation">
          <a className="nav-link" href="/#batches">
            Course library
          </a>
          <a className="nav-link" href="/#features">
            The experience
          </a>
        </nav>

        <a
          href="/#batches"
          className="btn-secondary min-h-0 gap-2 rounded-full px-4 py-2 text-sm sm:px-5"
        >
          Start learning <ArrowUpRight className="h-4 w-4 text-[#6258e8]" />
        </a>
      </div>
    </header>
  );
}
