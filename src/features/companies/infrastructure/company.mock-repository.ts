import type { Company } from "../domain/company.entity";

const companies: Company[] = [
  {
    id: 1,
    name: "Latin Top Jobs",
    description: "Plataforma de gestión de candidatos y procesos.",
  },
  {
    id: 2,
    name: "Tech Solutions",
    description: "Empresa de soluciones tecnológicas.",
  },
  {
    id: 3,
    name: "Code Factory",
    description: "Empresa enfocada en desarrollo de software.",
  },
];

export async function findCompanyById(id: number): Promise<Company | null> {
  return companies.find((company) => company.id === id) ?? null;
}

export async function findAllCompanies(): Promise<Company[]> {
  return companies;
}
