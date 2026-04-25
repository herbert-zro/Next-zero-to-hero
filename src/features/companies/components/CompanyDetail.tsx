import type { Company } from "../domain/company.entity";

type CompanyDetailProps = {
  company: Company;
};

export function CompanyDetail({ company }: CompanyDetailProps) {
  return (
    <section>
      <h1 className="text-3xl font-bold">{company.name}</h1>

      <p className="mt-4 text-gray-600">{company.description}</p>

      <p className="mt-4 text-sm text-gray-500">ID interno: {company.id}</p>
    </section>
  );
}
