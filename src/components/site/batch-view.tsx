import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  ListVideo,
  Play,
  Search,
  Video,
} from "lucide-react";
import type { BatchDetail, Lecture } from "@/lib/types";
import { VideoPlayer } from "./video-player";
import { cn } from "@/lib/utils";

type Props = {
  batch: BatchDetail;
  activeLectureId: string | null;
  onSelectLecture: (id: string) => void;
  onBack: () => void;
};

export function BatchView({ batch, activeLectureId, onSelectLecture, onBack }: Props) {
  const [tab, setTab] = useState<"lectures" | "notes">("lectures");
  const [query, setQuery] = useState("");

  const activeLecture: Lecture | undefined = useMemo(() => {
    if (activeLectureId) return batch.lectures.find((lecture) => lecture.id === activeLectureId);
    return batch.lectures[0];
  }, [batch.lectures, activeLectureId]);

  const activeIndex = batch.lectures.findIndex((lecture) => lecture.id === activeLecture?.id);
  const searchTerm = query.trim().toLowerCase();
  const filteredLectures = useMemo(
    () =>
      searchTerm
        ? batch.lectures.filter((lecture) => lecture.title.toLowerCase().includes(searchTerm))
        : batch.lectures,
    [batch.lectures, searchTerm],
  );
  const filteredNotes = useMemo(
    () =>
      searchTerm
        ? batch.notes.filter((note) => note.title.toLowerCase().includes(searchTerm))
        : batch.notes,
    [batch.notes, searchTerm],
  );

  const goNext = () => {
    if (activeIndex >= 0 && activeIndex < batch.lectures.length - 1) {
      onSelectLecture(batch.lectures[activeIndex + 1]!.id);
    }
  };

  const goPrevious = () => {
    if (activeIndex > 0) onSelectLecture(batch.lectures[activeIndex - 1]!.id);
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-7 sm:py-8">
      <button
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#696962] transition-colors hover:text-[#6258e8]"
        type="button"
      >
        <ArrowLeft className="h-4 w-4" />
        All courses
      </button>

      <section className="mb-5 flex flex-col gap-5 rounded-2xl border border-[#e8e7e1] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <img
          src={batch.image}
          alt=""
          className="aspect-video w-full rounded-xl object-cover sm:w-52"
        />
        <div className="min-w-0 flex-1">
          <p className="section-kicker">The course collection</p>
          <h1 className="text-premium-title mt-1 text-foreground">{batch.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f2ff] px-3 py-1.5 text-xs font-semibold text-[#4942a8]">
              <Video className="h-3.5 w-3.5" />
              {batch.lectures.length} lessons
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f2ff] px-3 py-1.5 text-xs font-semibold text-[#4942a8]">
              <FileText className="h-3.5 w-3.5" />
              {batch.notes.length} notes
            </span>
            <span className="rounded-full bg-[#f0f3e7] px-3 py-1.5 text-xs font-semibold text-[#586c27]">
              Free to explore
            </span>
          </div>
        </div>
      </section>

      <div className="course-layout grid grid-cols-1 lg:grid-cols-3">
        <section className="min-w-0 space-y-4 lg:col-span-2" aria-label="Course player">
          {activeLecture ? (
            <>
              <VideoPlayer
                key={activeLecture.id}
                src={activeLecture.link}
                poster={batch.image}
                title={activeLecture.title}
                onEnded={goNext}
                onNext={activeIndex < batch.lectures.length - 1 ? goNext : undefined}
                onPrev={activeIndex > 0 ? goPrevious : undefined}
              />
              <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#e8e7e1] bg-white p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#6258e8]">
                    Lesson {activeIndex + 1} of {batch.lectures.length}
                  </p>
                  <h2 className="mt-1 text-lg font-bold leading-snug text-foreground sm:text-xl">
                    {activeLecture.title}
                  </h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={goPrevious}
                    disabled={activeIndex <= 0}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8e7e1] text-[#6258e8] transition-colors hover:bg-[#f3f2ff] disabled:cursor-not-allowed disabled:opacity-35"
                    title="Previous lesson"
                    aria-label="Previous lesson"
                    type="button"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={goNext}
                    disabled={activeIndex >= batch.lectures.length - 1}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8e7e1] text-[#6258e8] transition-colors hover:bg-[#f3f2ff] disabled:cursor-not-allowed disabled:opacity-35"
                    title="Next lesson"
                    aria-label="Next lesson"
                    type="button"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-[#e8e7e1] bg-white px-6 text-center">
              <Video className="mb-3 h-8 w-8 text-[#6258e8]" />
              <p className="font-semibold text-foreground">Lessons are on their way.</p>
              <p className="mt-1 text-sm text-[#77766f]">
                There aren’t any video lessons in this course yet.
              </p>
            </div>
          )}
        </section>

        <aside className="course-sidebar flex max-h-[80vh] min-h-[26rem] flex-col lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)]">
          <div
            className="flex gap-2 border-b border-[#efeee9] p-3"
            role="tablist"
            aria-label="Course materials"
          >
            <button
              onClick={() => setTab("lectures")}
              className={cn(
                "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors sm:text-sm",
                tab === "lectures"
                  ? "bg-[#f0effd] text-[#4942a8]"
                  : "text-[#77766f] hover:bg-[#f7f6f2]",
              )}
              role="tab"
              aria-selected={tab === "lectures"}
              type="button"
            >
              <ListVideo className="h-4 w-4" /> Lessons <span>({batch.lectures.length})</span>
            </button>
            <button
              onClick={() => setTab("notes")}
              className={cn(
                "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors sm:text-sm",
                tab === "notes"
                  ? "bg-[#f0effd] text-[#4942a8]"
                  : "text-[#77766f] hover:bg-[#f7f6f2]",
              )}
              role="tab"
              aria-selected={tab === "notes"}
              type="button"
            >
              <BookMarked className="h-4 w-4" /> Notes <span>({batch.notes.length})</span>
            </button>
          </div>

          <div className="border-b border-[#efeee9] p-3">
            <label className="relative block" aria-label={`Search ${tab}`}>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#89878f]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={tab === "lectures" ? "Find a lesson…" : "Find a note…"}
                className="glass-input w-full rounded-lg py-2.5 pl-9 pr-3 text-sm placeholder:text-[#aaa8a1]"
                type="search"
                aria-label={`Search ${tab}`}
              />
            </label>
          </div>

          <div className="custom-scroll min-h-0 flex-1 overflow-y-auto p-2.5">
            {tab === "lectures" ? (
              filteredLectures.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-[#77766f]">
                  No lessons match that search.
                </p>
              ) : (
                <ul className="space-y-1.5" role="tabpanel">
                  {filteredLectures.map((lecture) => {
                    const isActive = lecture.id === activeLecture?.id;
                    const originalIndex = batch.lectures.findIndex(
                      (item) => item.id === lecture.id,
                    );

                    return (
                      <li key={lecture.id}>
                        <button
                          onClick={() => onSelectLecture(lecture.id)}
                          className={cn(
                            "lecture-row flex w-full items-start gap-3 rounded-xl border border-transparent p-3 text-left transition-colors",
                            isActive && "active",
                          )}
                          type="button"
                          aria-current={isActive ? "true" : undefined}
                        >
                          <span
                            className={cn(
                              "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold",
                              isActive ? "bg-[#6258e8] text-white" : "bg-[#f3f2ed] text-[#77766f]",
                            )}
                          >
                            {isActive ? <Check className="h-4 w-4" /> : originalIndex + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "line-clamp-2 block text-sm font-semibold leading-snug",
                                isActive ? "text-[#4942a8]" : "text-[#383832]",
                              )}
                            >
                              {lecture.title}
                            </span>
                            {isActive && (
                              <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6258e8]">
                                <Play className="h-2.5 w-2.5 fill-current" /> Now playing
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )
            ) : filteredNotes.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-[#77766f]">
                No notes match that search.
              </p>
            ) : (
              <ul className="space-y-1.5" role="tabpanel">
                {filteredNotes.map((note, index) => (
                  <li key={note.id}>
                    <a
                      href={note.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-start gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-[#d9d5fb] hover:bg-[#f7f6ff]"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f0effd] text-[#6258e8]">
                        <FileText className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block text-sm font-semibold leading-snug text-[#383832]">
                          {note.title}
                        </span>
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#89878f]">
                          <Download className="h-3 w-3" /> Note {index + 1}
                        </span>
                      </span>
                      <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-[#aaa8a1] transition-colors group-hover:text-[#6258e8]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center gap-2 border-t border-[#efeee9] px-4 py-3 text-[11px] font-medium text-[#89878f]">
            <FileText className="h-3.5 w-3.5 text-[#6258e8]" />
            Open a note in a new tab to view or download it.
          </div>
        </aside>
      </div>
    </main>
  );
}
