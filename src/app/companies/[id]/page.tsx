// src/app/companies/[id]/page.tsx

import { notFound } from "next/navigation";
import { getCompanyByIdUseCase } from "@/features/companies/application/get-company-by-id.use-case";
import { CompanyDetail } from "@/features/companies/components/CompanyDetail";
import { CompanyApiRepository } from "@/features/companies/infrastructure/company.api-repository";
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

  if (!companyId) {
    notFound();
  }

  const companyRepository = new CompanyApiRepository();

  const company = await getCompanyByIdUseCase(companyRepository, companyId);

  if (!company) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <CompanyDetail company={company} />
    </main>
  );
}
