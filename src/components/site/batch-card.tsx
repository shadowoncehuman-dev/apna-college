import { ArrowRight, FileText, Flame, PlayCircle } from "lucide-react";
import type { Batch } from "@/lib/types";

type Props = {
  batch: Batch;
  onOpen: (id: string) => void;
  index?: number;
};

export function BatchCard({ batch, onOpen, index = 0 }: Props) {
  return (
    <button
      onClick={() => onOpen(batch.id)}
      style={{ animationDelay: `${Math.min(index, 11) * 55}ms` }}
      className="batch-card group animate-rise cursor-pointer"
      type="button"
      aria-label={`Open ${batch.name}`}
    >
      <div className="batch-image">
        <img alt="" loading="lazy" src={batch.image} />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#4942a8] shadow-sm">
            Course
          </span>
          {batch.isPopular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff8e9] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#a46012] shadow-sm">
              <Flame className="h-3 w-3" /> Popular
            </span>
          )}
        </div>
      </div>

      <div className="batch-card-body">
        <h3 className="batch-card-title">{batch.name}</h3>

        <div className="batch-meta">
          <span className="inline-flex items-center gap-1.5">
            <PlayCircle className="h-3.5 w-3.5 text-[#6258e8]" />
            {batch.videoCount.toLocaleString("en-IN")} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#6258e8]" />
            {batch.pdfCount.toLocaleString("en-IN")} notes
          </span>
        </div>

        <div className="batch-card-footer mt-auto">
          <span>Explore course</span>
          <span className="batch-arrow" aria-hidden="true">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </button>
  );
}
