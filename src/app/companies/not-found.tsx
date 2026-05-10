// src/app/companies/not-found.tsx

import Link from "next/link";

export default function CompaniesNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center p-6">
      <section className="w-full rounded-2xl border bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-gray-500">404</p>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Company not found
        </h1>

        <p className="mt-3 text-gray-600">
          The company you are looking for does not exist or the URL is invalid.
        </p>

        <Link
          href="/companies"
          className="mt-6 inline-flex rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Back to companies
        </Link>
      </section>
    </main>
  );
}
