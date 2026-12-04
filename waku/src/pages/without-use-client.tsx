import { Suspense } from 'react';
import { WithoutUseClient } from '../components/without-use-client';

export default async function WithoutUseClientPage() {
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

export const getConfig = async () => {
  return {
    render: 'dynamic',
  } as const;
};
