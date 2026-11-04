import { ArrowDownRight, Sparkles } from "lucide-react";
import type { Batch } from "@/lib/types";
import { Features } from "./features";
import { BatchGrid } from "./batch-grid";

type Props = {
  batches: Batch[];
  onOpen: (id: string) => void;
};

export function HomeView({ batches, onOpen }: Props) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-14 pt-12 sm:px-7 sm:pt-16">
      <BatchGrid batches={batches} onOpen={onOpen} />

      <Features />

      <section className="cta-panel mb-8 text-center">
        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="eyebrow mx-auto mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Your next idea is waiting
          </div>
          <h2 className="text-premium-title text-foreground">
            A good place to <span className="text-gold-gradient">begin again.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#696962] sm:text-base">
            Choose a course, settle into a lesson, and keep moving forward at your own pace.
          </p>
          <a href="#batches" className="btn-gold mt-6 rounded-xl">
            Find your next course <ArrowDownRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </main>
  );
}
