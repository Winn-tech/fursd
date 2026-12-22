import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../../loading-panel";

export const metadata: Metadata = { title: "New bag" };

async function NewProduct() {
  await requireAdmin();
  return <ProductForm />;
}

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-typography/65 hover:text-typography">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Products
      </Link>
      <PageHeader title="New fragrance bag" description="Starts as a draft, so customers won't see it until you set it live." />
      <Suspense fallback={<LoadingPanel />}>
        <NewProduct />
      </Suspense>
    </div>
  );
}
