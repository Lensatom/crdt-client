import Link from "next/link";

const DUMMY_PREVIEWS = [
  "The morning fog rolled in over the harbour, softening the edges of every boat and crane. Mara pulled her coat tighter and kept walking, counting the lamps as she passed them.\n\nShe had promised herself she would finish the letter before the ferry left. Now it sat folded in her pocket, half written, every sentence a little braver than the last.",
  "Meeting notes, Thursday\n\nWe agreed to ship the first version of the editor by the end of the month. Two people can already type in the same notebook without overwriting each other.\n\nNext steps: cursor colours for each writer, a notebook list page, and a quick way to share a link with a friend.",
  "A short list of things worth remembering:\n\nWater the plants on the balcony before they forget what rain feels like. Call Grandma on Sunday. Return the library book that is now three weeks late.\n\nBuy bread, eggs, coffee and something nice for no particular reason.",
  "Chapter one\n\nNobody in the village could explain why the clock tower ran backwards. It had done so for as long as anyone remembered, ticking patiently toward yesterday.\n\nThe children made a game of it. Every evening they gathered beneath it and shouted out what they hoped to undo.",
  "Recipe: lemon olive oil cake\n\nWhisk three eggs with a cup of sugar until pale and thick. Add the zest of two lemons, half a cup of olive oil and a splash of milk.\n\nFold in the flour gently, pour into a lined tin and bake for forty minutes, until golden and fragrant.",
  "Dear future me,\n\nI hope you still write things down. I hope you kept the habit of noticing small things: the smell after rain, the way old songs sound better at night.\n\nMost of all, I hope you finished something you were proud of, even if nobody else ever read it.",
];

const pickDummyPreview = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return DUMMY_PREVIEWS[hash % DUMMY_PREVIEWS.length];
};

const ruledLines = {
  backgroundImage:
    "linear-gradient(to bottom, transparent calc(100% - 1px), rgb(156 163 175 / 0.5) calc(100% - 1px))",
  backgroundSize: "100% 18px",
  paddingTop: "2px",
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export interface NotebookCardProps {
  id: string;
  name: string;
  updatedAt: string;
  preview?: string;
}

export function NotebookCard({ id, name, updatedAt, preview }: NotebookCardProps) {
  return (
    <Link href={`/editor/${id}`} className="group block">
      <div className="aspect-3/4 w-full overflow-hidden border border-gray-300 bg-white pt-[10%] transition-all group-hover:border-black">
        <p
          className="h-full overflow-hidden px-[8%] text-[10px] leading-4.5 whitespace-pre-line text-gray-700"
          style={ruledLines}
        >
          {preview ?? pickDummyPreview(id)}
        </p>
      </div>
      <h2 className="mt-3 truncate text-lg font-bold group-hover:underline">{name}</h2>
      <p className="text-sm text-gray-600">Updated {formatDate(updatedAt)}</p>
    </Link>
  );
}

export function NotebookCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-3/4 w-full border border-gray-200 bg-gray-100" />
      <div className="mt-3 h-5 w-2/3 bg-gray-100" />
      <div className="mt-2 h-4 w-1/3 bg-gray-100" />
    </div>
  );
}
