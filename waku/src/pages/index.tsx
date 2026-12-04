import { Suspense } from 'react';
import { WithUseClient } from '../components/with-use-client';

export default async function HomePage() {
  return (
    <>
      <div>
        <h1>Hello World</h1>
      </div>

      <Suspense fallback={<div>from server...</div>}>
        <WithUseClient />
      </Suspense>
    </>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
