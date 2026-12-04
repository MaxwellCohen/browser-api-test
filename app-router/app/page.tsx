import { Suspense } from "react";
import { WithUseClient } from "@/components/with-use-client";

export default function Home() {
  console.log("Home page rendered");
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
