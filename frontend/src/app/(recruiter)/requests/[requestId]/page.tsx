import { Suspense } from "react";
import { PagePlaceholder } from "@/components/page-placeholder/PagePlaceholder";

async function RequestId({ params }: { params: PageProps<"/requests/[requestId]">["params"] }) {
  const { requestId } = await params;
  return <p>Resource Request: {requestId}</p>;
}

export default function RequestMatchesPage({ params }: PageProps<"/requests/[requestId]">) {
  return (
    <PagePlaceholder title="Resource Request and matches" canvasBoard="2.1 Request and matches">
      <Suspense>
        <RequestId params={params} />
      </Suspense>
    </PagePlaceholder>
  );
}
