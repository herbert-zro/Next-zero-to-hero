import { notFound } from "next/navigation";
import { getCompanyByIdUseCase } from "@/features/companies/application/get-company-by-id.use-case";
import { CompanyDetail } from "@/features/companies/components/CompanyDetail";
import { parsePositiveIntParam } from "@/lib/routing/parse-positive-int-param";

type CompanyPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CompanyPage({ params }: CompanyPageProps) {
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

  const serverMessage =
    "Este mensaje fue generado desde el Server Component de companies.";

  const serverRenderedAt = new Date().toLocaleString("es-SV", {
    dateStyle: "medium",
    timeStyle: "medium",
  });

  return (
    <CompanyDetail
      company={company}
      serverMessage={serverMessage}
      serverRenderedAt={serverRenderedAt}
    />
  );
}
