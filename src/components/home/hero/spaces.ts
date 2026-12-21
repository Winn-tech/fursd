import { Archive, Car, House, Lamp, Shirt, type LucideIcon } from "lucide-react";

import type { Space } from "@/lib/shopify/schema";

/**
 * The spaces that float around the hanging sachet in the hero. Each one is a
 * link to the bags made for that space.
 */
export type HeroSpace = {
  id: Space;
  label: string;
  icon: LucideIcon;
  /** Where the tag sits in the scene (Tailwind position classes). */
  position: string;
  /** How far it drifts with the pointer; bigger feels closer. */
  depth: number;
  /** Staggers the gentle bobbing so the tags never move in step. */
  floatDelay: string;
  floatDuration: string;
};

export const HERO_SPACES: HeroSpace[] = [
  {
    id: "closets",
    label: "Closets",
    icon: Shirt,
    position: "left-[0%] top-[16%]",
    depth: 1.4,
    floatDelay: "0s",
    floatDuration: "5.2s",
  },
  {
    id: "dressers",
    label: "Dressers",
    icon: Lamp,
    position: "right-[0%] top-[10%]",
    depth: 0.9,
    floatDelay: "-1.4s",
    floatDuration: "5.8s",
  },
  {
    id: "drawers",
    label: "Drawers",
    icon: Archive,
    position: "left-[-3%] top-[50%]",
    depth: 1.1,
    floatDelay: "-2.6s",
    floatDuration: "4.9s",
  },
  {
    id: "cars",
    label: "Cars",
    icon: Car,
    position: "right-[-3%] top-[44%]",
    depth: 1.6,
    floatDelay: "-0.8s",
    floatDuration: "5.5s",
  },
  {
    id: "home",
    label: "Every corner",
    icon: House,
    position: "right-[6%] bottom-[9%]",
    depth: 1.2,
    floatDelay: "-3.3s",
    floatDuration: "6.1s",
  },
];
