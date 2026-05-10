// src/app/companies/error.tsx

"use client";

import { useEffect } from "react";
import Link from "next/link";

type CompaniesErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function CompaniesError({ error, reset }: CompaniesErrorProps) {
  useEffect(() => {
    console.error("Companies route error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center p-6">
      <section className="w-full rounded-2xl border bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-red-600">Unexpected error</p>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          We could not load the companies
        </h1>

        <p className="mt-3 text-gray-600">
          Something went wrong while loading this section. You can try again or
          return to the home page.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            Try again
          </button>

          <Link
            href="/"
            className="rounded-lg border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Go home
          </Link>
        </div>
      </section>
    </main>
  );
}
