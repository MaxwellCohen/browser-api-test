'use client';

import { use } from 'react';
import { browser } from 'react-dom';
import { Counter } from './counter';

export function WithUseClient({
  storageKey = 'browser-api-test:waku:with-use-client',
}: {
  storageKey?: string;
}) {
  use(browser());
  return <Counter storageKey={storageKey} />;
}
