import { use } from "react";
import { browser } from "react-dom";
import { Counter } from "./Counter";

export function WithoutUseClient({
  storageKey = "browser-api-test:pages-router:without-use-client",
}: {
  storageKey?: string;
}) {
  use(browser());
  return <Counter storageKey={storageKey} />;
}
