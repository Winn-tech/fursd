const STORY_DATE = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** "December 12, 2026". Formatted in UTC so server and browser agree. */
export function formatStoryDate(isoDate: string): string {
  return STORY_DATE.format(new Date(isoDate));
}

export function storyHref(handle: string): string {
  return `/journal/${handle}`;
}

/** A category's chapter on the Journal page. */
export function chapterHref(categoryHandle: string): string {
  return `/journal#${categoryHandle}`;
}
