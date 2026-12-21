import Image from "next/image";

import type { Article } from "@/lib/journal/schema";

import { JournalCover } from "./journal-cover";

type Props = {
  article: Article;
  /** Position in the list; picks the stand-in cover's tone. */
  index: number;
  /** Shape and aspect ratio, e.g. "aspect-[4/5] rounded-t-full". */
  className?: string;
  sizes: string;
  /** Show the category on the stand-in cover (large covers only). */
  showLabel?: boolean;
  priority?: boolean;
};

/** A story's cover photo, or the styled linen cover until it has one. */
export function StoryArt({ article, index, className = "", sizes, showLabel = false, priority = false }: Props) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-[1.04]">
        {article.image ? (
          <Image
            src={article.image.url}
            alt={article.image.altText ?? ""}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
          />
        ) : (
          <JournalCover index={index} label={showLabel ? (article.category?.title ?? null) : null} />
        )}
      </div>
    </div>
  );
}
