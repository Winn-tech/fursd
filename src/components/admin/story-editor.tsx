"use client";

import { TableKit } from "@tiptap/extension-table";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Table,
  Undo2,
  Unlink,
  type LucideIcon,
} from "lucide-react";
import { useId, useState } from "react";

import { wordCount } from "@/lib/admin/journal-schema";

import { input } from "./form-parts";

/** Only what the story page can show; see KEPT_TAGS in lib/journal/story.ts. */
const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    strike: false,
    underline: false,
    link: { openOnClick: false, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } },
  }),
  TableKit.configure({ table: { resizable: false } }),
];

/** Mirrors the story page's styling, so writing looks like reading. */
const BODY_CLASS = [
  "min-h-[26rem] px-5 py-6 text-[1.0625rem] leading-[1.8] text-typography/85 outline-none sm:px-8",
  "[&>*:first-child]:mt-0 [&_p]:mt-5 [&_li_p]:mt-0 [&_strong]:font-semibold [&_strong]:text-typography",
  "[&_h2]:mt-10 [&_h2]:text-[1.6rem] [&_h2]:font-light [&_h2]:leading-tight [&_h2]:tracking-[-0.03em] [&_h2]:text-typography",
  "[&_h3]:mt-8 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-typography",
  "[&_ul]:mt-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ol]:mt-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6",
  "[&_blockquote]:my-8 [&_blockquote]:border-y [&_blockquote]:border-primary-300/80 [&_blockquote]:py-5 [&_blockquote]:text-xl [&_blockquote]:font-extralight [&_blockquote_p]:mt-0",
  "[&_a]:font-medium [&_a]:text-primary-800 [&_a]:underline [&_a]:decoration-primary-400 [&_a]:underline-offset-4",
  "[&_hr]:mx-auto [&_hr]:my-10 [&_hr]:w-16 [&_hr]:border-primary-400",
  "[&_table]:mt-5 [&_table]:w-full [&_table]:text-left [&_table]:text-base [&_td]:border [&_td]:border-primary-300/70 [&_td]:px-3 [&_td]:py-2 [&_td_p]:mt-0 [&_th]:border [&_th]:border-primary-300/70 [&_th]:bg-primary-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-sm [&_th]:text-primary-700 [&_th_p]:mt-0",
].join(" ");

export type LinkSuggestion = { href: string; label: string };

/** The story's text, with a toolbar of the styles the Journal supports. */
export function StoryEditor({
  initialHtml,
  onChange,
  labelId,
  errorId,
  linkSuggestions,
}: {
  initialHtml: string;
  onChange: (html: string) => void;
  labelId: string;
  /** Set while the story has a problem to fix. */
  errorId?: string;
  linkSuggestions: LinkSuggestion[];
}) {
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: initialHtml,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: { class: BODY_CLASS, role: "textbox", "aria-multiline": "true", "aria-labelledby": labelId },
    },
  });

  return (
    <div
      aria-describedby={errorId}
      className={`rounded-xl border bg-white transition focus-within:ring-2 focus-within:ring-primary-700/15 ${
        errorId ? "border-[#9a3b2a]" : "border-primary-700/20 focus-within:border-primary-700"
      }`}
    >
      {editor ? (
        <>
          <Toolbar editor={editor} linkSuggestions={linkSuggestions} />
          <EditorContent editor={editor} />
          <WordCount editor={editor} />
        </>
      ) : (
        <div aria-busy="true" className="h-[32rem] animate-pulse rounded-xl bg-primary-50" />
      )}
    </div>
  );
}

function WordCount({ editor }: { editor: Editor }) {
  const { words, minutes } = useEditorState({
    editor,
    selector: ({ editor }) => wordCount(editor.getText({ blockSeparator: " " })),
  });
  return (
    <p className="border-t border-primary-700/10 px-5 py-2 text-xs tabular-nums text-typography/60 sm:px-8">
      {words} {words === 1 ? "word" : "words"} · {minutes} min read
    </p>
  );
}

function Toolbar({ editor, linkSuggestions }: { editor: Editor; linkSuggestions: LinkSuggestion[] }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      h2: editor.isActive("heading", { level: 2 }),
      h3: editor.isActive("heading", { level: 3 }),
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      link: editor.isActive("link"),
      bullets: editor.isActive("bulletList"),
      numbers: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      table: editor.isActive("table"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div className="sticky top-0 z-20 rounded-t-xl border-b border-primary-700/10 bg-white">
      <div role="toolbar" aria-label="Text style" className="flex flex-wrap items-center gap-0.5 p-1.5">
        <Tool icon={Heading2} label="Heading" pressed={active.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
        <Tool icon={Heading3} label="Small heading" pressed={active.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
        <Divider />
        <Tool icon={Bold} label="Bold" pressed={active.bold} onClick={() => run().toggleBold().run()} />
        <Tool icon={Italic} label="Italic" pressed={active.italic} onClick={() => run().toggleItalic().run()} />
        <Tool icon={LinkIcon} label="Link" pressed={active.link || linkOpen} onClick={() => setLinkOpen((open) => !open)} />
        <Divider />
        <Tool icon={List} label="Bulleted list" pressed={active.bullets} onClick={() => run().toggleBulletList().run()} />
        <Tool icon={ListOrdered} label="Numbered list" pressed={active.numbers} onClick={() => run().toggleOrderedList().run()} />
        <Tool icon={Quote} label="Quote" pressed={active.quote} onClick={() => run().toggleBlockquote().run()} />
        <Tool icon={Minus} label="Dividing line" onClick={() => run().setHorizontalRule().run()} />
        <Tool
          icon={Table}
          label={active.table ? "Remove table" : "Table"}
          pressed={active.table}
          onClick={() =>
            active.table ? run().deleteTable().run() : run().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run()
          }
        />
        <Divider />
        <Tool icon={Undo2} label="Undo" disabled={!active.canUndo} onClick={() => run().undo().run()} />
        <Tool icon={Redo2} label="Redo" disabled={!active.canRedo} onClick={() => run().redo().run()} />
      </div>

      {active.table && (
        <div className="flex flex-wrap gap-1 border-t border-primary-700/10 px-2 py-1.5">
          <TextTool label="Add row" onClick={() => run().addRowAfter().run()} />
          <TextTool label="Remove row" onClick={() => run().deleteRow().run()} />
          <TextTool label="Add column" onClick={() => run().addColumnAfter().run()} />
          <TextTool label="Remove column" onClick={() => run().deleteColumn().run()} />
        </div>
      )}
      {linkOpen && <LinkRow editor={editor} suggestions={linkSuggestions} onClose={() => setLinkOpen(false)} />}
    </div>
  );
}

function LinkRow({ editor, suggestions, onClose }: { editor: Editor; suggestions: LinkSuggestion[]; onClose: () => void }) {
  const id = useId();
  const [href, setHref] = useState<string>(editor.getAttributes("link").href ?? "");
  const [problem, setProblem] = useState<string | null>(null);

  function apply() {
    const typed = href.trim();
    if (!typed) return setProblem("Type or choose a link.");
    // "fursd.com/shop" means a website; "/shop" and "#section" are on this site.
    const value = /^(\/|#|[a-z][a-z0-9+.-]*:)/i.test(typed) ? typed : `https://${typed}`;
    if (!/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(value)) return setProblem("That kind of link can't be used.");

    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !editor.isActive("link")) {
      // Nothing selected: write the page's name, or the address itself.
      const text = suggestions.find((s) => s.href === value)?.label ?? typed;
      chain.insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href: value } }] }).run();
    } else {
      chain.setLink({ href: value }).run();
    }
    onClose();
  }

  return (
    <div className="border-t border-primary-700/10 px-3 py-2.5">
      <label htmlFor={id} className="text-xs font-medium text-typography/70">
        Link to a bag, a page or another website
      </label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <input
          id={id}
          autoFocus
          list={`${id}-options`}
          value={href}
          onChange={(e) => {
            // Changing the address isn't a change to the story yet.
            e.stopPropagation();
            setHref(e.target.value);
            setProblem(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (e.key !== "Enter") return;
            e.preventDefault();
            apply();
          }}
          placeholder="/products/cedar-and-linen or https://…"
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${id}-hint`}
          className={`${input} min-w-0 flex-1 basis-56`}
        />
        <datalist id={`${id}-options`}>
          {suggestions.map((s) => (
            <option key={s.href} value={s.href}>
              {s.label}
            </option>
          ))}
        </datalist>
        <button
          type="button"
          onClick={apply}
          className="rounded-lg bg-typography px-3.5 py-2 text-sm font-semibold text-cream transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
        >
          Add link
        </button>
        {editor.isActive("link") && (
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            <Unlink aria-hidden="true" className="size-4" />
            Remove link
          </button>
        )}
      </div>
      <p
        id={`${id}-hint`}
        role={problem ? "alert" : undefined}
        className={`mt-1.5 text-xs ${problem ? "font-medium text-[#9a3b2a]" : "text-typography/60"}`}
      >
        {problem ?? "Bags you link to are shown under the story in “Bags for this story”."}
      </p>
    </div>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-primary-700/15" />;
}

function Tool({
  icon: Icon,
  label,
  pressed,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  /** Leave out for buttons that act once, like Undo. */
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      // Keep the text selected while a style is applied to it.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-lg text-typography/70 transition hover:bg-primary-50 hover:text-typography aria-pressed:bg-primary-200 aria-pressed:text-typography disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-primary-700"
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}

function TextTool({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="rounded-md px-2.5 py-1 text-xs font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
    >
      {label}
    </button>
  );
}
