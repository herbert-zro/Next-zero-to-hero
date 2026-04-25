"use client";
import { useState } from "react";

type CompanyCounterProps = {
  companyId: number;
  companyName: string;
  initialValue?: number;
};

export function CompanyCounter({
  companyId,
  companyName,
  initialValue = 0,
}: CompanyCounterProps) {
  const [count, setCount] = useState(initialValue);

  const isAtInitial = count === initialValue;

  function increment(): void {
    setCount((currentCount) => currentCount + 1);
  }

  function decrement(): void {
    setCount((currentCount) => currentCount - 1);
  }

  function reset(): void {
    setCount(initialValue);
  }

  return (
    <section
      aria-labelledby="counter-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60"
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Client Component
          </p>
          <h2
            id="counter-heading"
            className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50"
          >
            Contador interactivo
          </h2>
        </div>

        <span
          className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          title="Company ID recibido desde servidor"
        >
          ID #{companyId}
        </span>
      </header>

      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Estado local para <strong className="font-medium text-slate-900 dark:text-slate-100">{companyName}</strong>
      </p>

      <div className="mt-6 flex flex-col items-center gap-2 rounded-xl bg-slate-50 py-8 dark:bg-slate-950/40">
        <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Valor actual
        </span>
        <output
          aria-live="polite"
          className="font-mono text-6xl font-bold tabular-nums text-slate-900 dark:text-slate-50"
        >
          {count}
        </output>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={decrement}
          aria-label="Disminuir contador"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:active:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
        >
          −1
        </button>

        <button
          type="button"
          onClick={reset}
          disabled={isAtInitial}
          aria-label="Reiniciar contador al valor inicial"
          className="inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 active:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800 dark:active:bg-slate-700 dark:focus-visible:ring-offset-slate-900"
        >
          Reset
        </button>

        <button
          type="button"
          onClick={increment}
          aria-label="Incrementar contador"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          +1
        </button>
      </div>
    </section>
  );
}
