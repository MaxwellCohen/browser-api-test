import { Suspense } from "react";
import { connection } from "next/server";
import { WithoutUseClient } from "@/components/without-use-client";

export default async function WithoutUseClientPage() {
  await connection();
  return (
    <>
      <div>
        <h1>Without &quot;use client&quot;</h1>
      </div>

      <Suspense fallback={<div>from server...</div>}>
        <WithoutUseClient />
      </Suspense>
    </>
  );
}
