import { ArrowDown, ArrowUp } from "lucide-react";

const button =
  "grid size-8 place-items-center rounded-lg text-typography/65 transition hover:bg-primary-100 hover:text-typography disabled:opacity-25 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-primary-700";

/** Up and down arrows for an ordered list. The actions are Server Actions. */
export function MoveButtons({
  name,
  up,
  down,
  isFirst,
  isLast,
}: {
  name: string;
  up: () => Promise<void>;
  down: () => Promise<void>;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div className="flex shrink-0 flex-col">
      <form action={up}>
        <button type="submit" disabled={isFirst} aria-label={`Move ${name} up`} className={button}>
          <ArrowUp aria-hidden="true" className="size-4" />
        </button>
      </form>
      <form action={down}>
        <button type="submit" disabled={isLast} aria-label={`Move ${name} down`} className={button}>
          <ArrowDown aria-hidden="true" className="size-4" />
        </button>
      </form>
    </div>
  );
}
