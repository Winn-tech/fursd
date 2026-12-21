"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { RotatingSeal } from "@/components/brand/rotating-seal";
import { Sachet } from "@/components/product/sachet";

import { ScentWisps } from "./scent-wisps";
import { HERO_SPACES } from "./spaces";

const BADGE_TEXT = "NATURALLY SCENTED • BEAUTIFUL SPACES • ";

/**
 * The hero's illustrated scene: a fragrance bag hanging in a linen alcove,
 * with the spaces it is made for floating around it. With a mouse, the
 * layers drift apart slightly to give a sense of depth.
 */
export function HeroScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scene.style.setProperty("--mx", x.toFixed(3));
        scene.style.setProperty("--my", y.toFixed(3));
      });
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = scene.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      set(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
    };
    const onLeave = () => set(0, 0);

    scene.addEventListener("pointermove", onMove);
    scene.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      className="relative mx-auto aspect-[5/6] w-full max-w-[34rem]"
    >
      {/* Arched linen alcove */}
      <div
        aria-hidden="true"
        className="parallax absolute inset-x-[9%] top-0 bottom-[5%] overflow-hidden rounded-t-full bg-gradient-to-b from-primary-200 via-[#efe6d6] to-cream shadow-[inset_0_2px_30px_rgb(108_80_45/0.08)]"
        style={{ "--depth": -0.4 } as React.CSSProperties}
      >
        <div className="linen-texture absolute inset-0" />
        <div className="absolute inset-x-[12%] top-[6%] bottom-0 rounded-t-full border border-accent-400/40" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-cream to-transparent" />
      </div>

      {/* Shadow on the "floor" of the alcove, swaying with the bag */}
      <div
        aria-hidden="true"
        className="sachet-shadow absolute left-1/2 top-[80%] h-[5%] w-[38%] rounded-[50%] bg-primary-950/15 blur-md"
      />

      <ScentWisps className="absolute left-1/2 top-[2%] w-[78%] -translate-x-1/2" />

      {/* The hanging bag */}
      <div className="absolute left-1/2 top-0 w-[54%] -translate-x-1/2">
        <div className="parallax" style={{ "--depth": 0.5 } as React.CSSProperties}>
          <div className="sachet-sway">
            <Sachet className="h-auto w-full drop-shadow-[0_18px_24px_rgb(48_37_28/0.18)]" />
          </div>
        </div>
      </div>

      {/* Rotating seal */}
      <div
        aria-hidden="true"
        className="parallax absolute bottom-[3%] left-[1%] w-[24%] max-w-[7.5rem]"
        style={{ "--depth": 0.8 } as React.CSSProperties}
      >
        <RotatingSeal text={BADGE_TEXT} />
      </div>

      {/* Spaces the bag is made for */}
      <ul aria-label="Shop by space">
        {HERO_SPACES.map((space) => {
          const Icon = space.icon;
          return (
            <li
              key={space.id}
              className={`parallax absolute ${space.position}`}
              style={{ "--depth": space.depth } as React.CSSProperties}
            >
              <div
                className="float-bob"
                style={{ animationDelay: space.floatDelay, animationDuration: space.floatDuration }}
              >
                <Link
                  href={`/shop?space=${space.id}`}
                  aria-label={`Shop fragrance bags for ${space.label.toLowerCase()}`}
                  className="group flex items-center gap-2 rounded-full border border-primary-200 bg-white/85 py-1.5 pr-4 pl-1.5 text-sm font-medium text-typography shadow-[0_8px_24px_-10px_rgb(48_37_28/0.35)] backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-primary-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  <span className="grid size-7 place-items-center rounded-full bg-primary-700 text-cream transition group-hover:bg-primary-900">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  {space.label}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
