import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { HomeView } from "@/components/site/home-view";
import { fetchBatches } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zxkai × TRMS — Learn a little. Go a long way." },
      {
        name: "description",
        content:
          "Explore Apna College courses, lessons, and notes in one thoughtfully made learning portal by Zxkai TRMS.",
      },
      { property: "og:title", content: "Zxkai × TRMS — Learn a little. Go a long way." },
      {
        property: "og:description",
        content:
          "Explore Apna College courses, lessons, and notes in one thoughtfully made learning portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const {
    data: batches = [],
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["batches"],
    queryFn: fetchBatches,
    staleTime: Infinity,
  });

  const lectures = batches.reduce((a, b) => a + b.videoCount, 0);
  const notes = batches.reduce((a, b) => a + b.pdfCount, 0);
  const featured = batches.find((batch) => batch.isPopular) ?? batches[0];

  return (
    <div className="site-shell flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-7 sm:pt-10">
        <Hero batches={batches.length} lectures={lectures} notes={notes} featured={featured} />
      </div>
      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#6258e8]/20 border-t-[#6258e8]" />
          <p className="mt-4 text-sm text-[#77766f]" role="status">
            Finding your courses…
          </p>
        </div>
      ) : isError ? (
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-16 sm:px-7">
          <section
            className="w-full rounded-2xl border border-[#e8e7e1] bg-white px-6 py-12 text-center"
            role="alert"
          >
            <p className="section-kicker">A small hiccup</p>
            <h2 className="text-premium-title mt-2 text-foreground">
              We couldn’t load the course library.
            </h2>
            <p className="mt-3 text-sm text-[#77766f]">
              Check your connection and give it another try.
            </p>
            <button className="btn-gold mt-5 rounded-xl" onClick={() => refetch()} type="button">
              Try again
            </button>
          </section>
        </main>
      ) : batches.length === 0 ? (
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-16 sm:px-7">
          <section
            className="w-full rounded-2xl border border-[#e8e7e1] bg-white px-6 py-12 text-center"
            role="status"
          >
            <p className="section-kicker">The library is taking a breather</p>
            <h2 className="text-premium-title mt-2 text-foreground">
              No courses are available right now.
            </h2>
            <p className="mt-3 text-sm text-[#77766f]">Please refresh the page in a moment.</p>
          </section>
        </main>
      ) : (
        <HomeView
          batches={batches}
          onOpen={(id) => navigate({ to: "/batch/$batchId", params: { batchId: id } })}
        />
      )}
      <Footer />
    </div>
  );
}
