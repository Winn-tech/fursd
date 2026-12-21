import { Leaf } from "lucide-react";
import { useId } from "react";

type Props = {
  /** Runs once around the circle; end it with a separator, e.g. " • ". */
  text: string;
  /** Size and position, e.g. "absolute -bottom-6 left-0 w-28". */
  className?: string;
};

/** A round bronze seal with slowly turning text and a leaf at its centre. Decorative. */
export function RotatingSeal({ text, className = "" }: Props) {
  const pathId = `seal-${useId().replace(/:/g, "")}`;

  return (
    <div aria-hidden="true" className={className}>
      <div className="relative aspect-square rounded-full bg-primary-700 text-cream shadow-lg shadow-primary-950/20">
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full">
          <defs>
            <path id={pathId} d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
          </defs>
          <text fill="currentColor" fontSize="8.4" fontWeight="600" letterSpacing="1.2">
            <textPath href={`#${pathId}`} textLength="226">
              {text}
            </textPath>
          </text>
        </svg>
        <Leaf
          className="absolute left-1/2 top-1/2 size-[26%] -translate-x-1/2 -translate-y-1/2 text-accent-400"
          strokeWidth={1.6}
        />
      </div>
    </div>
  );
}
