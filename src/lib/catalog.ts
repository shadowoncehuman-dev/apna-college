import type { Batch, BatchDetail } from "./types";

export async function fetchBatches(): Promise<Batch[]> {
  const res = await fetch("/data/batches.json");
  if (!res.ok) throw new Error("Failed to load batches");
  return res.json();
}

export async function fetchBatch(id: string): Promise<BatchDetail> {
  const res = await fetch(`/data/batch/${encodeURIComponent(id)}.json`);
  if (!res.ok) throw new Error("Failed to load batch");
  return res.json();
}
