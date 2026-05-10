// src/features/companies/domain/company.repository.ts

import type { Company } from "./company.entity";

export interface CompanyRepository {
  findAll(): Promise<Company[]>;
  findById(id: number): Promise<Company | null>;
}
