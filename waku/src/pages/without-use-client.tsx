import { Suspense } from 'react';
import { Link } from 'waku';
import { WithoutUseClient } from '../components/without-use-client';

export default async function WithoutUseClientPage() {
  return (
    <div className="flex flex-col gap-6">
      <title>Without &quot;use client&quot; — Waku</title>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Without <code className="font-mono">&quot;use client&quot;</code> (RSC)
        </h1>
        <Link
          to="/"
          className="text-sm font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
        >
          ← Back to comparison
        </Link>
      </div>

      <Suspense fallback={<div>from server... (waiting for browser)</div>}>
        <WithoutUseClient />
      </Suspense>
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'dynamic',
  } as const;
};
