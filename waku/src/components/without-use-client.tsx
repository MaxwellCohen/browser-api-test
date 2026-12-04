import { use } from 'react';
import { browser } from 'react-dom';
import { Counter } from './counter';

export function WithoutUseClient({
  storageKey = 'browser-api-test:waku:without-use-client',
}: {
  storageKey?: string;
}) {
  use(browser());
  return <Counter storageKey={storageKey} />;
}
