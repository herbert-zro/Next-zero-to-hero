// src/app/companies/page.tsx

import { getCompaniesUseCase } from "@/features/companies/application/get-companies.use-case";
import { CompanyList } from "@/features/companies/components/CompanyList";
import { CompanyApiRepository } from "@/features/companies/infrastructure/company.api-repository";

export default async function CompaniesPage() {
  const companyRepository = new CompanyApiRepository();

  const companies = await getCompaniesUseCase(companyRepository);

  return (
    <main>
      <h1>Companies</h1>

      <CompanyList companies={companies} />
    </main>
  );
}
