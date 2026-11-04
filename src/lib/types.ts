export type Batch = {
  id: string
  name: string
  image: string
  videoCount: number
  pdfCount: number
  isPopular: boolean
  originalPrice: number
  startDate: string
}

export type Lecture = {
  id: string
  title: string
  link: string
  sourceId: string | null
  type: string
  orderIdx: number
}

export type Note = {
  id: string
  title: string
  url: string
  orderIdx: number
}

export type BatchDetail = Batch & {
  lectures: Lecture[]
  notes: Note[]
  lastSyncedAt: Date | string | null
}
