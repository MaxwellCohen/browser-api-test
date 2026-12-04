import { use } from "react";
import { browser } from "react-dom";
import { Counter } from "./Counter";

export function WithoutUseClient({
  storageKey = "browser-api-test:tanstack-start:without-use-client",
}: {
  storageKey?: string;
}) {
  use(browser());
  return <Counter storageKey={storageKey} />;
}
