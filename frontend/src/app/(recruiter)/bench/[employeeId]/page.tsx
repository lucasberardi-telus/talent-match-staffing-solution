import { Suspense } from "react";
import { PagePlaceholder } from "@/components/page-placeholder/PagePlaceholder";

async function EmployeeId({ params }: { params: PageProps<"/bench/[employeeId]">["params"] }) {
  const { employeeId } = await params;
  return <p>Employee: {employeeId}</p>;
}

export default function EmployeeProfilePage({ params }: PageProps<"/bench/[employeeId]">) {
  return (
    <PagePlaceholder title="Employee profile" canvasBoard="1.4 Editable profile">
      <Suspense>
        <EmployeeId params={params} />
      </Suspense>
    </PagePlaceholder>
  );
}
