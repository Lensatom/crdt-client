import Link from "next/link";

const ruledLines = {
  backgroundImage:
    "linear-gradient(to bottom, transparent calc(100% - 1px), rgb(156 163 175 / 0.5) calc(100% - 1px))",
  backgroundSize: "100% 18px",
  paddingTop: "2px",
};

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const formatDate = (value: string) => {
  const date = new Date(value);
  const now = new Date();
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS);

  if (daysAgo === 0) return `today, ${time}`;
  if (daysAgo === 1) return `yesterday, ${time}`;
  if (daysAgo > 1 && daysAgo < 7) {
    return `${date.toLocaleDateString(undefined, { weekday: "long" })}, ${time}`;
  }

  const day = date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
  return `${day}, ${time}`;
};

export interface NotebookCardProps {
  id: string;
  name: string;
  updatedAt: string;
  preview?: string | null;
}

export function NotebookCard({ id, name, updatedAt, preview }: NotebookCardProps) {
  return (
    <Link href={`/editor/${id}`} title={name} className="group block">
      <div className="aspect-3/4 w-full overflow-hidden border border-gray-300 bg-white pt-[10%] transition-all group-hover:border-black">
        <p
          className="h-full overflow-hidden px-[8%] text-[10px] leading-4.5 whitespace-pre-line text-gray-700"
          style={ruledLines}
        >
          {preview}
        </p>
      </div>
      <h2 className="mt-2 truncate text-base font-bold group-hover:underline sm:text-lg">{name}</h2>
      <p className="text-xs -mt-1 text-gray-500">Last updated {formatDate(updatedAt)}</p>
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
