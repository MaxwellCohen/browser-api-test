'use client';

import { use } from 'react';
import { browser } from 'react-dom';
import { Counter } from './counter';

export function WithUseClient() {
  console.log('WithUseClient rendered');
  use(browser());
  console.log('WithUseClient rendered after browser');
  return <Counter />;
}
