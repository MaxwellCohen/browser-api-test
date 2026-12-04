import { Link } from 'waku';
import { WithUseClient } from '../components/with-use-client';

export default async function WithoutSuspensePage() {
  return (
    <div className="flex flex-col gap-6">
      <title>Without Suspense — Waku</title>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">
          Without <code className="font-mono">&lt;Suspense&gt;</code>
        </h1>
        <Link
          to="/"
          className="text-sm font-medium text-blue-600 underline hover:text-blue-700 dark:text-blue-400"
        >
          ← Back to comparison
        </Link>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        <code className="font-mono">use(browser())</code> requires a surrounding{' '}
        <code className="font-mono">&lt;Suspense&gt;</code> boundary during SSR.
        This route intentionally omits one so the recoverable exception becomes a
        real render error.
      </p>
      <WithUseClient storageKey="browser-api-test:waku:without-suspense" />
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'dynamic',
  } as const;
};
