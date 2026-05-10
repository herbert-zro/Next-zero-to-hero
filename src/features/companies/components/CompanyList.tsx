// src/features/companies/components/CompanyList.tsx
import Link from "next/link";
import type { Company } from "../domain/company.entity";

import {
  getCompanyInitials,
  normalizeCompanyWebsiteUrl,
} from "../helpers/company-formatters";

type CompanyListProps = {
  companies: Company[];
};

export function CompanyList({ companies }: CompanyListProps) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Directory
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
            Companies
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            Browse {companies.length}{" "}
            {companies.length === 1 ? "organization" : "organizations"} with
            full contact and location details.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white/60 px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
          <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
          {companies.length} total
        </div>
      </header>

      <ul
        role="list"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
      >
        {companies.map((company) => (
          <li key={company.id}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm ring-1 ring-black/2 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:ring-white/4">
              <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-br from-indigo-500/10 via-purple-500/5 to-transparent dark:from-indigo-400/10 dark:via-purple-400/5" />

              <div className="relative flex items-start gap-4 p-6 pb-4">
                <div
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 text-base font-bold text-white shadow-md shadow-indigo-500/20"
                  aria-hidden
                >
                  {getCompanyInitials(company.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-lg font-semibold text-slate-900 dark:text-slate-50">
                      {company.name}
                    </h3>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      #{company.id}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                    @{company.username}
                  </p>
                </div>
              </div>

              <figure className="mx-6 rounded-xl border-l-2 border-indigo-500 bg-slate-50 px-4 py-3 dark:bg-slate-800/50">
                <blockquote className="text-sm italic text-slate-700 dark:text-slate-300">
                  &ldquo;{company.company.catchPhrase}&rdquo;
                </blockquote>
                <figcaption className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {company.company.name} &middot;{" "}
                  <span className="capitalize">{company.company.bs}</span>
                </figcaption>
              </figure>

              <dl className="mt-5 grid gap-3 px-6 text-sm">
                <div className="flex items-center gap-3">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    aria-hidden
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>
                  <dt className="sr-only">Email</dt>
                  <dd className="min-w-0 flex-1">
                    <a
                      href={`mailto:${company.email}`}
                      className="block truncate text-slate-700 hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-400"
                    >
                      {company.email}
                    </a>
                  </dd>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    aria-hidden
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
                    </svg>
                  </span>
                  <dt className="sr-only">Phone</dt>
                  <dd className="min-w-0 flex-1 truncate text-slate-700 dark:text-slate-300">
                    {company.phone}
                  </dd>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    aria-hidden
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12h20" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                  </span>
                  <dt className="sr-only">Website</dt>
                  <dd className="min-w-0 flex-1">
                    <a
                      href={normalizeCompanyWebsiteUrl(company.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 truncate text-slate-700 hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-400"
                    >
                      {company.website}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-3 opacity-60"
                        aria-hidden
                      >
                        <path d="M7 17 17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/30">
                <div className="flex items-start gap-3">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-indigo-400 dark:ring-slate-700"
                    aria-hidden
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-4"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Address
                    </p>
                    <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">
                      {company.address.suite}, {company.address.street}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {company.address.city}, {company.address.zipcode}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                      {company.address.geo.lat}, {company.address.geo.lng}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-auto border-t border-slate-100 px-6 py-4 dark:border-slate-800">
                <Link
                  href={`/companies/${company.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  View details
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
