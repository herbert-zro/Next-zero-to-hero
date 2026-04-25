import type { Company } from "../domain/company.entity";
import { CompanyCounter } from "./CompanyCounter";

type CompanyDetailProps = {
  company: Company;
  serverMessage: string;
  serverRenderedAt: string;
};

export function CompanyDetail({
  company,
  serverMessage,
  serverRenderedAt,
}: CompanyDetailProps) {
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

        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {serverMessage}
        </p>

        <dl className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
          <div className="flex items-center gap-2">
            <dt className="text-slate-500 dark:text-slate-400">
              Renderizado en servidor:
            </dt>
            <dd className="font-mono text-slate-900 dark:text-slate-100">
              {serverRenderedAt}
            </dd>
          </div>
        </dl>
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
