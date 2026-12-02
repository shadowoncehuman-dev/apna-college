import { ArrowDown, ArrowRight, BookOpen, FileText, PlayCircle } from "lucide-react";
import type { Batch } from "@/lib/types";

type Props = {
  batches: number;
  lectures: number;
  notes: number;
  featured?: Batch | undefined;
};

export function Hero({ batches, lectures, notes, featured }: Props) {
  const stats = [
    { value: batches, label: "Courses" },
    { value: lectures, label: "Lessons" },
    { value: notes, label: "Study notes" },
  ];

  return (
    <section className="hero-surface animate-rise">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="h-2 w-2 rounded-full bg-[#6258e8]" />
          Your next chapter starts here
        </div>

        <h1 className="text-premium-display mt-6 text-foreground">
          Learn a little.
          <br />
          <span>Go a long way.</span>
        </h1>

        <p className="hero-lead">
          Your favorite Apna College courses, lessons, and notes—all together in one thoughtfully
          made place.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#batches" className="btn-gold rounded-xl">
            Explore courses <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#features" className="btn-secondary rounded-xl">
            <BookOpen className="h-4 w-4 text-[#6258e8]" /> What you’ll find
          </a>
        </div>

        <div className="stat-grid" aria-label="Course library totals">
          {stats.map((stat) => (
            <div className="stat-card" key={stat.label}>
              <strong>{stat.value.toLocaleString("en-IN")}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="hero-art" aria-hidden="true">
        <div className="hero-orbit" />
        <div className="hero-art-image">
          {featured ? (
            <img src={featured.image} alt="" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#d8d4ff] via-[#f2efff] to-[#c3d8db]" />
          )}
          <div className="hero-art-caption">
            {featured?.name ?? "A new skill is closer than you think."}
          </div>
        </div>
        <div className="hero-note">
          <strong className="flex items-center gap-1.5">
            <PlayCircle className="h-4 w-4" /> Press play
          </strong>
          Pick up right where curiosity takes you.
        </div>
        <span className="absolute left-2 top-10 hidden rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#4942a8] shadow-sm sm:inline-flex">
          <FileText className="mr-1.5 h-3.5 w-3.5" /> Lessons + notes
        </span>
        <p className="absolute bottom-1 left-4 hidden items-center gap-2 text-xs font-semibold text-[#68665f] sm:flex">
          <ArrowDown className="h-3.5 w-3.5" /> Take a look around
        </p>
      </div>
    </section>
  );
}
