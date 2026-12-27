"use client";

import { useActionState, useState } from "react";

import { AnnouncementBarClient } from "@/components/announcement-bar-client";
import { saveAnnouncement } from "@/lib/admin/announcement-actions";
import type { FormState } from "@/lib/admin/form-state";
import { contrastRatio, type Announcement } from "@/lib/announcement/schema";

import { Card, ChoiceCards, Field, input, SaveBar } from "./form-parts";
import type { LinkSuggestion } from "./story-editor";
import { submitKeepingValues } from "./submit-keeping-values";

const INITIAL: FormState = {};
const MESSAGE_MAX = 500;
/** Slowest setting on the slider, in seconds. */
const SLOWEST = 120;
const READABLE = 4.5;

/** FURSD's palette, in pairs that are easy to read. */
const PRESETS = [
  { name: "Bronze", background: "#6C502D", textColor: "#F8F5EF" },
  { name: "Dark", background: "#1F160C", textColor: "#E9DDC9" },
  { name: "Sand", background: "#E9DDC9", textColor: "#30251C" },
  { name: "Tan", background: "#C5AA83", textColor: "#30251C" },
];

/** The announcement bar's settings, with a preview that updates as you type. */
export function AnnouncementForm({
  announcement,
  pages,
  notice,
}: {
  announcement: Announcement;
  pages: LinkSuggestion[];
  notice?: string;
}) {
  const [state, action, pending] = useActionState(saveAnnouncement, INITIAL);
  const [dirty, setDirty] = useState(false);
  const [values, setValues] = useState({ ...announcement, link: announcement.link ?? "" });
  const set = (change: Partial<typeof values>) => {
    setValues((all) => ({ ...all, ...change }));
    setDirty(true);
  };

  const errors = state.fieldErrors ?? {};
  const describedBy = (name: string) => (errors[name] ? `${name}-error` : `${name}-hint`);
  const readable = contrastRatio(values.background, values.textColor) >= READABLE;

  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-5 pb-24" noValidate>
      <section aria-label="Preview" className="overflow-hidden rounded-2xl border border-primary-700/10 bg-white">
        <div className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
          <h2 className="font-semibold text-typography">Preview</h2>
          <p className="text-typography/65">{values.isActive ? "Shown on every shop page" : "Switched off: visitors won’t see it"}</p>
        </div>
        <div inert className={values.isActive ? undefined : "opacity-40"}>
          <AnnouncementBarClient
            announcement={{ ...values, content: values.content.trim() || "Your message", link: null }}
          />
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <Card title="Message">
            <Field
              id="content"
              label="Text"
              hint={`Short works best. It’s shown in capitals. ${values.content.length}/${MESSAGE_MAX}`}
              error={errors.content}
            >
              <input
                id="content"
                name="content"
                value={values.content}
                onChange={(e) => set({ content: e.target.value })}
                maxLength={MESSAGE_MAX}
                autoComplete="off"
                aria-invalid={errors.content ? true : undefined}
                aria-describedby={describedBy("content")}
                className={input}
              />
            </Field>
            <Field
              id="link"
              label="Link"
              hint="Optional. Choose a page, or paste an https:// address."
              error={errors.link}
            >
              <input
                id="link"
                name="link"
                list="link-options"
                value={values.link}
                onChange={(e) => set({ link: e.target.value })}
                placeholder="/shop"
                autoComplete="off"
                aria-invalid={errors.link ? true : undefined}
                aria-describedby={describedBy("link")}
                className={input}
              />
              <datalist id="link-options">
                {pages.map((p) => (
                  <option key={p.href} value={p.href}>
                    {p.label}
                  </option>
                ))}
              </datalist>
            </Field>
          </Card>

          <Card title="Colors">
            <div role="group" aria-label="Ready-made colors" className="flex flex-wrap gap-2">
              {PRESETS.map(({ name, background, textColor }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => set({ background, textColor })}
                  aria-pressed={
                    values.background.toUpperCase() === background && values.textColor.toUpperCase() === textColor
                  }
                  style={{ backgroundColor: background, color: textColor }}
                  className="rounded-lg px-4 py-2 text-sm font-semibold outline-offset-2 transition aria-pressed:outline-2 aria-pressed:outline-primary-700 focus-visible:outline-2 focus-visible:outline-typography"
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <ColorField id="background" label="Background" value={values.background} error={errors.background} onChange={(background) => set({ background })} />
              <ColorField id="textColor" label="Text" value={values.textColor} error={errors.textColor} onChange={(textColor) => set({ textColor })} />
            </div>
            {!readable && (
              <p role="status" className="text-sm text-[#7d5514]">
                These two colors are close, so the message will be hard to read. Try a lighter or darker one.
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Status">
            <ChoiceCards
              name="isActive"
              legend="Status"
              value={values.isActive ? "on" : "off"}
              onChange={(value) => set({ isActive: value === "on" })}
              options={[
                ["on", "On", "Shown at the top of every shop page."],
                ["off", "Off", "Hidden, with your settings kept."],
              ]}
            />
          </Card>
          <Card title="Movement">
            <div>
              <label htmlFor="speed" className="text-sm font-medium text-typography">
                Speed
              </label>
              <input
                id="speed"
                name="speed"
                type="range"
                min={10}
                max={Math.max(SLOWEST, values.speed)}
                step={5}
                value={values.speed}
                onChange={(e) => set({ speed: Number(e.target.value) })}
                aria-valuetext={`${values.speed} seconds to pass`}
                className="mt-2 w-full accent-primary-700"
              />
              <p className="flex justify-between text-xs text-typography/65">
                <span>Faster</span>
                <span className="tabular-nums">{values.speed} seconds to pass</span>
                <span>Slower</span>
              </p>
            </div>
            <ChoiceCards
              name="direction"
              legend="Direction"
              value={values.direction}
              onChange={(direction) => set({ direction })}
              options={[
                ["left", "Right to left", "The usual reading direction."],
                ["right", "Left to right", "Moves the other way."],
              ]}
            />
          </Card>
        </div>
      </div>

      <SaveBar
        error={state.error}
        notice={dirty ? undefined : notice}
        status={dirty ? "Unsaved changes" : "Announcement bar"}
        cancelHref="/admin"
        saveLabel="Save changes"
        pending={pending}
      />
    </form>
  );
}

function ColorField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field id={id} label={label} error={error}>
      <div className="flex items-center gap-3">
        <input
          id={id}
          name={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 cursor-pointer rounded-lg border border-primary-700/20 bg-white p-1 focus-visible:outline-2 focus-visible:outline-primary-700"
        />
        <span className="font-mono text-[13px] uppercase text-typography/75">{value}</span>
      </div>
    </Field>
  );
}
