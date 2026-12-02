import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { BatchView } from "@/components/site/batch-view";
import { fetchBatch } from "@/lib/catalog";

const search = z.object({ lecture: z.string().optional() });

export const Route = createFileRoute("/batch/$batchId")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Course lessons — Apna College" },
      {
        name: "description",
        content: "Watch Apna College lessons and explore class notes in one focused learning library.",
      },
      { property: "og:title", content: "Course lessons — Apna College" },
      {
        property: "og:description",
        content: "Explore Apna College lessons and class notes in one focused learning library.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BatchPage,
});

function BatchPage() {
  const { batchId } = Route.useParams();
  const { lecture } = Route.useSearch();
  const navigate = useNavigate();

  const {
    data: batch,
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["batch", batchId],
    queryFn: () => fetchBatch(batchId),
      staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="site-shell flex min-h-screen flex-col">
      <Navbar />
      {isLoading ? (
        <main className="flex flex-1 flex-col items-center justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#6258e8]/20 border-t-[#6258e8]" />
          <p className="mt-4 text-sm text-[#77766f]" role="status">
            Getting your course ready…
          </p>
        </main>
      ) : isError || !batch ? (
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-16 sm:px-7">
          <section
            className="w-full rounded-2xl border border-[#e8e7e1] bg-white px-6 py-12 text-center"
            role="alert"
          >
            <p className="section-kicker">Let’s get you back on track</p>
            <h1 className="text-premium-title mt-2 text-foreground">
              {isError ? "We couldn’t open this course." : "This course isn’t available."}
            </h1>
            <p className="mt-3 text-sm text-[#77766f]">
              Try again, or head back to the course library.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {isError && (
                <button className="btn-gold rounded-xl" onClick={() => refetch()} type="button">
                  Try again
                </button>
              )}
              <button
                className="btn-secondary rounded-xl"
                onClick={() => navigate({ to: "/" })}
                type="button"
              >
                Back to courses
              </button>
            </div>
          </section>
        </main>
      ) : (
        <BatchView
          key={batch.id}
          batch={batch}
          activeLectureId={lecture ?? null}
          onSelectLecture={(id) =>
            navigate({ to: "/batch/$batchId", params: { batchId }, search: { lecture: id } })
          }
          onBack={() => navigate({ to: "/" })}
        />
      )}
      <Footer />
    </div>
  );
}
