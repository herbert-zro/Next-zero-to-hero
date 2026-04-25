import Link from "next/link";

const companies = [
  {
    id: 1,
    name: "Latin Top Jobs",
  },
  {
    id: 2,
    name: "Tech Solutions",
  },
  {
    id: 3,
    name: "Code Factory",
  },
];

export default function CompaniesPage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Empresas</h1>

      <p className="mt-4 text-gray-600">
        Selecciona una empresa para ver su detalle.
      </p>

      <ul className="mt-6 space-y-3">
        {companies.map((company) => (
          <li key={company.id}>
            <Link
              href={`/companies/${company.id}`}
              className="text-blue-600 hover:underline"
            >
              {company.name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
