import Link from "next/link";
import { ChevronRight } from "lucide-react";

type ChapterListProps = {
  chapters: { id: number; name: string; slug: string }[];
  baseUrl: string;
};

export function ChapterList({ chapters, baseUrl }: ChapterListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {chapters.map((chapter) => (
        <li key={chapter.id}>
          <Link
            href={`${baseUrl}/${chapter.slug}`}
            className="flex items-center justify-between gap-4 rounded-lg bg-white p-4 font-body text-sm font-bold md:text-base"
          >
            <span className="min-w-0 break-words">{chapter.name}</span>
            <ChevronRight className="shrink-0 text-style-green" />
          </Link>
        </li>
      ))}
    </ul>
  );
}