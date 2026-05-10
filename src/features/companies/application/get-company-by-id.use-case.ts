// src/features/companies/application/get-company-by-id.use-case.ts

import type { Company } from "../domain/company.entity";
import type { CompanyRepository } from "../domain/company.repository";

export async function getCompanyByIdUseCase(
  companyRepository: CompanyRepository,
  id: number,
): Promise<Company | null> {
  return companyRepository.findById(id);
}
