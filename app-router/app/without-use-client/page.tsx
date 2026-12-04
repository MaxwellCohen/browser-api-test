import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { WithoutUseClient } from "@/components/without-use-client";

export default async function WithoutUseClientPage() {
  await connection();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Without <code className="font-mono">&quot;use client&quot;</code> (RSC)
        </h1>
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
        >
          ← Back to comparison
        </Link>
      </div>

      <Suspense fallback={<div>from server... (waiting for browser)</div>}>
        <WithoutUseClient />
      </Suspense>
    </main>
  );
}
