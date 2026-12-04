import { Suspense } from "react";
import { PagePlaceholder } from "@/components/page-placeholder/PagePlaceholder";

async function RoleId({ params }: { params: PageProps<"/roles/[roleId]">["params"] }) {
  const { roleId } = await params;
  return <p>Generic role: {roleId}</p>;
}

export default function GenericRolePage({ params }: PageProps<"/roles/[roleId]">) {
  return (
    <PagePlaceholder title="Generic role" canvasBoard="3.2 Generic role">
      <Suspense>
        <RoleId params={params} />
      </Suspense>
    </PagePlaceholder>
  );
}
