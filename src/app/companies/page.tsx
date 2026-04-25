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
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          Server Component
        </span>
      </header>

      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
        Empresas
      </h1>

      <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        Selecciona una empresa para ver su detalle.
      </p>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {companies.map((company) => (
          <li key={company.id}>
            <Link
              href={`/companies/${company.id}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-700 dark:focus-visible:ring-offset-slate-950"
            >
              <div className="min-w-0">
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  #{company.id}
                </span>
                <p className="mt-1 truncate text-base font-semibold text-slate-900 dark:text-slate-50">
                  {company.name}
                </p>
              </div>

              <span
                aria-hidden="true"
                className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
