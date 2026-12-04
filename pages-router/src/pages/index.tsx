
import { Suspense } from "react";
import { WithoutUseClient } from "@/components/without-use-client";

export default function Home() {
  return (<>
    <div>
     <h1>Hello World</h1>
    </div>
 
    <Suspense fallback={<div>from server...</div>}>
     <WithoutUseClient />
 
    </Suspense>
   </>
   );
}
