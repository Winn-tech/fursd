import "server-only";

import { formatMoney } from "../format";
import { getLatestArticles } from "../journal/get-articles";
import type { Article } from "../journal/schema";
import { getCatalogue } from "../shopify/client";
import { SPACE_LABELS, type Product } from "../shopify/schema";

// Products and Journal stories go into the assistant's instructions so it can
// match a customer's needs against them. That is cheap while both lists are
// small; past a few hundred entries, switch to a search tool. Both lists come
// from Shopify through the same cached reads the pages use.
const MAX_PRODUCTS = 150;
const MAX_ARTICLES = 50;
// Resent with every message, so each description is cut to its opening.
const MAX_SUMMARY_CHARS = 240;

export function summarize(text: string) {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_SUMMARY_CHARS);
}

export function describeProduct(product: Product): string {
  const { scentFamily, notes, spaces, longevity } = product.fragrance;
  const packs = product.variants
    .map((v) => `${v.title} ${formatMoney(v.price)}${v.availableForSale ? "" : " (sold out)"}`)
    .join("; ");
  const facts = [
    `link: /products/${product.handle}`,
    scentFamily && `family: ${scentFamily}`,
    notes.length > 0 && `notes: ${notes.join(", ")}`,
    spaces.length > 0 && `made for: ${spaces.map((s) => SPACE_LABELS[s]).join(", ")}`,
    longevity && `lasts: ${longevity}`,
    `packs: ${packs}`,
    product.badge && product.badge.toUpperCase(),
    !product.availableForSale && "SOLD OUT",
  ].filter(Boolean);

  const description = summarize(product.description) || "No description provided.";
  return `- ${product.title} | ${facts.join(" | ")}\n  ${description}`;
}

/**
 * Journal stories don't have pages of their own yet, so each links to its
 * chapter on /journal. Switch to /journal/<handle> once story pages exist.
 */
export function articleLink(article: Article): string {
  return article.category ? `/journal#${article.category.handle}` : "/journal";
}

export function describeArticle(article: Article): string {
  const category = article.category ? ` | category: ${article.category.title}` : "";
  return `- ${article.title} | link: ${articleLink(article)}${category}\n  ${summarize(article.excerpt)}`;
}

export async function getCatalogueForAssistant(): Promise<string> {
  const products = await getCatalogue();
  return (products ?? []).slice(0, MAX_PRODUCTS).map(describeProduct).join("\n");
}

export async function getArticlesForAssistant(): Promise<string> {
  const articles = await getLatestArticles(MAX_ARTICLES);
  return articles.map(describeArticle).join("\n");
}
