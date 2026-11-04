import { FileText, Focus, Laptop, LibraryBig, PlayCircle, Search } from "lucide-react";

const FEATURES = [
  {
    icon: LibraryBig,
    title: "A library that makes sense",
    desc: "Browse familiar courses together, with the details you need before you pick one.",
  },
  {
    icon: PlayCircle,
    title: "Press play, get learning",
    desc: "A built-in video player keeps lessons close and playback controls easy to reach.",
  },
  {
    icon: FileText,
    title: "Notes alongside lessons",
    desc: "Find the downloadable course notes right beside the lectures they support.",
  },
  {
    icon: Search,
    title: "Find exactly what you need",
    desc: "Search across course names, individual lectures, and notes in seconds.",
  },
  {
    icon: Laptop,
    title: "Good on any screen",
    desc: "A responsive layout that feels at home on your phone, laptop, or somewhere in between.",
  },
  {
    icon: Focus,
    title: "Made for a clear head",
    desc: "Less clutter around the content, so it is easier to settle into the next topic.",
  },
];

export function Features() {
  return (
    <section id="features" className="mb-16 scroll-mt-24">
      <div className="section-header flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">A calmer way to study</p>
          <h2 className="text-premium-title text-foreground">Everything in its right place.</h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#77766f]">
          Less time hunting through tabs. More time getting to the good part.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <article
            key={feature.title}
            className="feature-card animate-rise"
            style={{ animationDelay: `${index * 55}ms` }}
          >
            <div className="feature-icon mb-4">
              <feature.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mb-1.5 text-lg font-bold text-foreground">{feature.title}</h3>
            <p className="text-sm leading-relaxed text-[#77766f]">{feature.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
