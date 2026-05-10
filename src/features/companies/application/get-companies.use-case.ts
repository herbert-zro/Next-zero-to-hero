// src/features/companies/application/get-companies.use-case.ts

import type { Company } from "../domain/company.entity";
import type { CompanyRepository } from "../domain/company.repository";

export async function getCompaniesUseCase(
  companyRepository: CompanyRepository,
): Promise<Company[]> {
  return companyRepository.findAll();
}
