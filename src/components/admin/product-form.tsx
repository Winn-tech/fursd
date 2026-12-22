"use client";

import Link from "next/link";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import { useActionState, useRef, useState, type ReactNode } from "react";

import { saveProduct, type SaveProductState } from "@/lib/admin/product-actions";
import { LOW_STOCK, MAX_NOTES, MAX_PACKS, type AdminProduct } from "@/lib/admin/product-schema";
import { BADGES, SCENT_FAMILIES, SPACE_LABELS, SPACES, type Space } from "@/lib/shopify/schema";

type Pack = { key: string; id: string; title: string; price: string; stock: string };

const INITIAL: SaveProductState = {};

const input =
  "w-full rounded-lg border border-primary-700/20 bg-white px-3 py-2 text-sm text-typography outline-none transition placeholder:text-typography/35 focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15 aria-[invalid=true]:border-[#9a3b2a]";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-primary-700/10 bg-white p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-typography">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-typography/60">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-typography">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-[#9a3b2a]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-typography/55">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Create or edit a fragrance bag: details, fragrance, merchandising and packs. */
export function ProductForm({ product, notice }: { product?: AdminProduct; notice?: string }) {
  const [state, action, pending] = useActionState(saveProduct, INITIAL);
  const nextKey = useRef(0);
  const [dirty, setDirty] = useState(false);

  const [title, setTitle] = useState(product?.title ?? "");
  const [handle, setHandle] = useState(product?.handle ?? "");
  const [handleEdited, setHandleEdited] = useState(Boolean(product));
  const [description, setDescription] = useState(product?.description ?? "");
  const [status, setStatus] = useState(product?.status ?? "draft");
  const [scentFamily, setScentFamily] = useState<string>(product?.scentFamily ?? "");
  const [notes, setNotes] = useState(product?.notes.join(", ") ?? "");
  const [spaces, setSpaces] = useState<Space[]>(product?.spaces ?? []);
  const [longevity, setLongevity] = useState(product?.longevity ?? "");
  const [badge, setBadge] = useState<string>(product?.badge ?? "");
  const [packs, setPacks] = useState<Pack[]>(() =>
    (product?.packs.length ? product.packs : [{ id: "", title: "Single bag", price: "", stock: 0 }]).map((p, i) => ({
      key: `pack-${i}`,
      id: p.id,
      title: p.title,
      price: p.price,
      stock: String(p.stock),
    })),
  );

  const errors = state.fieldErrors ?? {};
  const invalid = (name: string) => (errors[name] ? true : undefined);
  const describedBy = (id: string, name: string) => (errors[name] ? `${id}-error` : `${id}-hint`);
  const updatePack = (key: string, change: Partial<Pack>) =>
    setPacks((all) => all.map((p) => (p.key === key ? { ...p, ...change } : p)));

  return (
    <form action={action} onChange={() => setDirty(true)} className="pb-24" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Card title="Basics">
            <Field id="title" label="Name" error={errors.title}>
              <input
                id="title"
                name="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!handleEdited) setHandle(slugify(e.target.value));
                }}
                maxLength={120}
                required
                aria-invalid={invalid("title")}
                aria-describedby={errors.title ? "title-error" : undefined}
                className={input}
              />
            </Field>
            <Field
              id="handle"
              label="Web address"
              hint={`fursd.com/products/${handle || "…"}`}
              error={errors.handle}
            >
              <input
                id="handle"
                name="handle"
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value.toLowerCase());
                  setHandleEdited(true);
                }}
                maxLength={80}
                spellCheck={false}
                aria-invalid={invalid("handle")}
                aria-describedby={describedBy("handle", "handle")}
                className={`${input} font-mono text-[13px]`}
              />
            </Field>
            <Field
              id="description"
              label="Description"
              hint="The first paragraph shows beside the price. Separate paragraphs with a blank line."
              error={errors.description}
            >
              <textarea
                id="description"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                maxLength={5000}
                aria-invalid={invalid("description")}
                aria-describedby={describedBy("description", "description")}
                className={`${input} resize-y leading-relaxed`}
              />
            </Field>
          </Card>

          <Card title="Fragrance" description="Powers the scent finder, shop filters and the scent assistant.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="scentFamily" label="Scent family" error={errors.scentFamily}>
                <select
                  id="scentFamily"
                  name="scentFamily"
                  value={scentFamily}
                  onChange={(e) => setScentFamily(e.target.value)}
                  aria-invalid={invalid("scentFamily")}
                  className={input}
                >
                  <option value="">Not set</option>
                  {SCENT_FAMILIES.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </Field>
              <Field id="longevity" label="Lasts" hint="Shown as written, e.g. Up to 8 weeks." error={errors.longevity}>
                <input
                  id="longevity"
                  name="longevity"
                  value={longevity}
                  onChange={(e) => setLongevity(e.target.value)}
                  maxLength={60}
                  aria-invalid={invalid("longevity")}
                  aria-describedby={describedBy("longevity", "longevity")}
                  className={input}
                />
              </Field>
            </div>
            <Field id="notes" label="Scent notes" hint={`Separate with commas, up to ${MAX_NOTES}.`} error={errors.notes}>
              <input
                id="notes"
                name="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cedarwood, Fresh Linen, White Musk"
                aria-invalid={invalid("notes")}
                aria-describedby={describedBy("notes", "notes")}
                className={input}
              />
            </Field>
            <fieldset>
              <legend className="text-sm font-medium text-typography">Made for</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SPACES.map((space) => (
                  <label
                    key={space}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-primary-700/20 px-3 py-1.5 text-sm text-typography/80 transition has-[:checked]:border-primary-700 has-[:checked]:bg-primary-100 has-[:checked]:text-typography has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-700"
                  >
                    <input
                      type="checkbox"
                      name="spaces"
                      value={space}
                      checked={spaces.includes(space)}
                      onChange={(e) =>
                        setSpaces((all) => (e.target.checked ? [...all, space] : all.filter((s) => s !== space)))
                      }
                      className="size-3.5 accent-primary-700"
                    />
                    {SPACE_LABELS[space]}
                  </label>
                ))}
              </div>
            </fieldset>
          </Card>

          <Card title="Packs" description={`Each pack is a size customers choose, with its own price and stock. Up to ${MAX_PACKS}.`}>
            {errors.packs && <p className="text-xs font-medium text-[#9a3b2a]">{errors.packs}</p>}
            <div className="hidden grid-cols-[1fr_7rem_9rem] gap-3 text-xs font-medium text-typography/60 sm:grid">
              <span>Pack name</span>
              <span>Price (USD)</span>
              <span>Stock</span>
            </div>
            <ul className="space-y-3">
              {packs.map((pack, i) => (
                <li key={pack.key} className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_7rem_9rem]">
                  <input type="hidden" name="packId" value={pack.id} />
                  <input
                    name="packTitle"
                    value={pack.title}
                    onChange={(e) => updatePack(pack.key, { title: e.target.value })}
                    aria-label={`Pack ${i + 1} name`}
                    placeholder="Set of 3"
                    maxLength={60}
                    className={`${input} col-span-2 sm:col-span-1`}
                  />
                  <div className="relative">
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-typography/45">
                      $
                    </span>
                    <input
                      name="packPrice"
                      value={pack.price}
                      onChange={(e) => updatePack(pack.key, { price: e.target.value })}
                      aria-label={`Pack ${i + 1} price in US dollars`}
                      inputMode="decimal"
                      placeholder="18.00"
                      className={`${input} pl-6 tabular-nums`}
                    />
                  </div>
                  <div className="flex gap-3">
                    <input
                      name="packStock"
                      value={pack.stock}
                      onChange={(e) => updatePack(pack.key, { stock: e.target.value })}
                      aria-label={`Pack ${i + 1} stock`}
                      inputMode="numeric"
                      className={`${input} tabular-nums ${
                        Number(pack.stock) <= LOW_STOCK ? "bg-[#fbf3e4]" : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setPacks((all) => all.filter((p) => p.key !== pack.key))}
                      disabled={packs.length === 1}
                      aria-label={`Remove pack ${i + 1}`}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-typography/50 transition hover:bg-primary-100 hover:text-[#9a3b2a] disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-primary-700"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {packs.length < MAX_PACKS && (
              <button
                type="button"
                onClick={() => setPacks((all) => [...all, { key: `new-${nextKey.current++}`, id: "", title: "", price: "", stock: "0" }])}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-primary-700 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
              >
                <Plus aria-hidden="true" className="size-4" />
                Add a pack
              </button>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Status">
            <fieldset>
              <legend className="sr-only">Status</legend>
              <div className="space-y-2">
                {(
                  [
                    ["active", "Live", "Visible in the shop."],
                    ["draft", "Draft", "Hidden from customers."],
                  ] as const
                ).map(([value, label, hint]) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-primary-700/15 p-3 transition has-[:checked]:border-primary-700 has-[:checked]:bg-primary-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-700"
                  >
                    <input
                      type="radio"
                      name="status"
                      value={value}
                      checked={status === value}
                      onChange={() => setStatus(value)}
                      className="mt-0.5 accent-primary-700"
                    />
                    <span>
                      <span className="block text-sm font-medium text-typography">{label}</span>
                      <span className="block text-xs text-typography/60">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </Card>

          <Card title="Merchandising">
            <Field id="badge" label="Badge" hint="Shown on product cards and the product page." error={errors.badge}>
              <select
                id="badge"
                name="badge"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                aria-describedby={describedBy("badge", "badge")}
                className={input}
              >
                <option value="">None</option>
                {BADGES.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
          </Card>

          <Card title="Photos">
            <p className="text-sm text-typography/65">
              Photo upload arrives with the Shopify connection. Until then the storefront shows the illustrated bag.
            </p>
          </Card>
        </div>
      </div>

      {/* Save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-primary-700/10 bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <div aria-live="polite" className="min-w-0 text-sm">
            {state.error ? (
              <p role="alert" className="font-medium text-[#9a3b2a]">
                {state.error}
              </p>
            ) : notice && !dirty ? (
              <p className="flex items-center gap-1.5 font-medium text-[#3f5a2c]">
                <Check aria-hidden="true" className="size-4" />
                {notice}
              </p>
            ) : (
              <p className="truncate text-typography/55">{product ? "Editing " + product.title : "New fragrance bag"}</p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              href="/admin/products"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-lg bg-typography px-4 py-2 text-sm font-semibold text-cream transition hover:bg-primary-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
              {pending ? "Saving…" : product ? "Save changes" : "Create bag"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
