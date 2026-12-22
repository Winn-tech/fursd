import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { StatusPill } from "@/components/admin/status-pill";
import { getAdminProduct } from "@/lib/admin/products-store";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../../loading-panel";

export const metadata: Metadata = { title: "Edit bag" };

async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^\d{1,20}$/.test(id)) notFound();
  const product = await getAdminProduct(`gid://shopify/Product/${id}`);
  if (!product) notFound();
  const { created, saved } = await searchParams;
  const notice = created === "1" ? "Bag created" : saved === "1" ? "Changes saved" : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.title}
        description={<StatusPill status={product.status} />}
        actions={
          product.status === "active" ? (
            <Link
              href={`/products/${product.handle}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary-700/20 bg-white px-3.5 py-2 text-sm font-medium text-typography transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-700"
            >
              View in store
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </Link>
          ) : undefined
        }
      />
      <ProductForm key={product.updatedAt} product={product} notice={notice} />
    </div>
  );
}

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-typography/65 hover:text-typography">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Products
      </Link>
      <Suspense fallback={<LoadingPanel />}>
        <EditProduct {...props} />
      </Suspense>
    </div>
  );
}
