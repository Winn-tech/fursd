import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Suspense } from "react";

import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Card, secondaryButton } from "@/components/admin/form-parts";
import { MoveButtons } from "@/components/admin/move-buttons";
import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import { QuestionForm } from "@/components/admin/question-form";
import { RichText } from "@/components/info/rich-text";
import { deleteQuestion, moveQuestion } from "@/lib/admin/faq-actions";
import { listQuestions } from "@/lib/admin/faq-store";
import { getLinkSuggestions } from "@/lib/admin/link-suggestions";
import { requireAdmin } from "@/lib/admin/session";
import { FAQ_PLACE_LABELS } from "@/lib/faq/schema";

import { LoadingPanel } from "../loading-panel";

export const metadata: Metadata = { title: "FAQ" };

async function Questions({ searchParams }: { searchParams: PageProps<"/admin/faq">["searchParams"] }) {
  await requireAdmin();
  const [questions, pages, params] = await Promise.all([listQuestions(), getLinkSuggestions(), searchParams]);
  const notice = params.saved === "1" ? "Question saved." : params.deleted === "1" ? "Question deleted." : null;

  return (
    <div className="space-y-6">
      {notice && (
        <p role="status" className="text-sm font-medium text-[#3f5a2c]">
          {notice}
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-label="Questions in order" className="rounded-2xl border border-primary-700/10 bg-white">
          {questions.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-typography/65">
              No questions yet. The FAQ section stays hidden until you add one.
            </p>
          ) : (
            <ol className="divide-y divide-primary-700/10">
              {questions.map((q, i) =>
                params.edit === q.id ? (
                  <li key={q.id} className="bg-primary-50/60 p-5">
                    <QuestionForm question={q} pages={pages} />
                  </li>
                ) : (
                  <li key={q.id} className="flex gap-4 p-5">
                    <MoveButtons
                      name={`“${q.question}”`}
                      up={moveQuestion.bind(null, q.id, -1)}
                      down={moveQuestion.bind(null, q.id, 1)}
                      isFirst={i === 0}
                      isLast={i === questions.length - 1}
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-typography">{q.question}</h2>
                      <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-typography/70">
                        <RichText linksOnly>{q.answer}</RichText>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        {q.places.length === 0 ? (
                          <span className="rounded-full border border-dashed border-primary-700/30 px-2.5 py-0.5 text-xs font-medium text-typography/70">
                            Hidden
                          </span>
                        ) : (
                          q.places.map((place) => (
                            <span key={place} className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-typography/80">
                              {FAQ_PLACE_LABELS[place]}
                            </span>
                          ))
                        )}
                        <Link
                          href={`/admin/faq?edit=${q.id}`}
                          className="ml-2 rounded-lg px-3 py-2 text-sm font-medium text-typography/65 transition hover:bg-primary-100 hover:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
                        >
                          Edit<span className="sr-only"> “{q.question}”</span>
                        </Link>
                        <ConfirmDelete
                          action={deleteQuestion.bind(null, q.id)}
                          subject={`“${q.question}”`}
                          question="Delete this question?"
                        />
                      </div>
                    </div>
                  </li>
                ),
              )}
            </ol>
          )}
        </section>

        <Card title="New question" description="Added at the end. Move it with the arrows.">
          {/* A new key clears the form after a question is added. */}
          <QuestionForm key={questions.at(-1)?.id ?? "first"} pages={pages} />
        </Card>
      </div>
    </div>
  );
}

export default function FaqAdminPage({ searchParams }: PageProps<"/admin/faq">) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="FAQ"
        description="Questions and answers on the homepage and About page, in the order visitors see them."
        actions={
          <>
            <Link href="/#faq" target="_blank" className={secondaryButton}>
              Homepage
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </Link>
            <Link href="/about#faq" target="_blank" className={secondaryButton}>
              About page
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </Link>
          </>
        }
      />
      <DummyDataNote subject="live" />
      <Suspense fallback={<LoadingPanel />}>
        <Questions searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
