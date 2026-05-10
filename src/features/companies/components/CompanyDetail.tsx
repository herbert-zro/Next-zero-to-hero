import type { Company } from "../domain/company.entity";
import { CompanyCounter } from "./CompanyCounter";

type CompanyDetailProps = {
  company: Company;
};

export function CompanyDetail({ company }: CompanyDetailProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <section className="rounded-2xl border border-slate-200 bg-linear-to-br from-white to-slate-50 p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900/40">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Server Component
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
          {company.name}
        </h1>
      </section>

      <div className="mt-6">
        <CompanyCounter
          companyId={company.id}
          companyName={company.name}
          initialValue={5}
        />
      </div>
    </main>
  );
}
