import type { Space } from "../shopify/schema";

/** Where and how a bag goes in each space. Used on Discover and product pages. */
export const PLACEMENTS: { space: Space; where: string; how: string }[] = [
  {
    space: "closets",
    where: "On the rail",
    how: "Hang it between garments, where the air moves each time you open the door.",
  },
  {
    space: "drawers",
    where: "On folded clothes",
    how: "Lay it flat on top or tuck it into a corner, then close the drawer and let the scent gather.",
  },
  {
    space: "dressers",
    where: "On a tray or knob",
    how: "Rest it beside your things or hang it from a handle, out of direct sunlight.",
  },
  {
    space: "cars",
    where: "From the mirror",
    how: "Hang it where it never blocks your view, or tuck it into a door pocket.",
  },
  {
    space: "home",
    where: "On a hook or handle",
    how: "Entryways, bathrooms and guest rooms: anywhere a door opens and closes.",
  },
];
