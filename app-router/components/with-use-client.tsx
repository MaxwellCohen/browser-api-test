"use client";

import { use } from "react";
import { browser } from "react-dom";
import { Counter } from "./Counter";

export function WithUseClient({
  storageKey = "browser-api-test:app-router:with-use-client",
}: {
  storageKey?: string;
}) {
  use(browser());
  return <Counter storageKey={storageKey} />;
}
