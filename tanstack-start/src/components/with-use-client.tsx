"use client";

import { use } from "react";
import { browser } from "react-dom";
import { Counter } from "./Counter";

export function WithUseClient({
  storageKey = "browser-api-test:tanstack-start:with-use-client",
}: {
  storageKey?: string;
}) {
  use(browser());
  return <Counter storageKey={storageKey} />;
}
