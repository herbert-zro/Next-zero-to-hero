import { notFound } from "next/navigation";
import { CompanyDetail } from "@/features/companies/components/CompanyDetail";
import { getCompanyByIdUseCase } from "@/features/companies/application/get-company-by-id.use-case";
import { parsePositiveIntParam } from "@/lib/routing/parse-positive-int-param";

type CompanyDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CompanyDetailPage({
  params,
}: CompanyDetailPageProps) {
  const { id } = await params;

  const companyId = parsePositiveIntParam(id);

  if (companyId === null) {
    notFound();
  }

  const company = await getCompanyByIdUseCase({
    id: companyId,
  });

  if (!company) {
    notFound();
  }

  return (
    <main className="p-8">
      <CompanyDetail company={company} />
    </main>
  );
}
