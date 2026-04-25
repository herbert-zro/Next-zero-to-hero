# 01 — Diferencia entre Server y Client Components

> **Objetivo:** entender qué corre dónde, qué se puede hacer en cada uno, y por qué Next.js los separa así. Esto es el cimiento de toda la sección.

---

## La pregunta de fondo: ¿dónde se ejecuta tu código?

En React puro, esa pregunta tiene una respuesta única: **en el navegador**. Tú abres `index.html`, llega un bundle de JavaScript, React arranca, monta tus componentes, y todo vive ahí.

En Next.js con App Router la respuesta cambia: **depende del componente**. Hay dos lugares posibles donde tu código puede correr:

| | 🟢 Server Component | 🔵 Client Component |
|---|---|---|
| **Dónde corre** | En el servidor (Node.js / runtime de Next.js). | En el navegador del usuario. |
| **Cuándo corre** | En cada request (modo dinámico) o en build (modo estático). | Cuando React hidrata el componente, y luego en cada interacción. |
| **Resultado que viaja al navegador** | HTML ya renderizado + datos serializados. | Bundle de JavaScript + HTML inicial. |
| **Tiene `useState`, `useEffect`?** | ❌ No. | ✅ Sí. |
| **Tiene `onClick`, `onChange`?** | ❌ No. | ✅ Sí. |
| **Puede ser `async function`?** | ✅ Sí (esa es una de sus superpoderes). | ❌ No (al menos no como componente). |
| **Puede acceder a base de datos / filesystem / secrets?** | ✅ Sí. | ❌ No (y aunque pudieras, sería una catástrofe de seguridad). |
| **Puede usar `window`, `document`, `localStorage`?** | ❌ No. | ✅ Sí. |
| **Necesita la directiva `"use client"`?** | ❌ No (es el default). | ✅ Sí (en la primera línea del archivo). |

> 🧠 **Nota mental de Senior:** mira esta tabla con calma. Las dos primeras filas son las que mandan; las demás son consecuencia. Si entiendes "corre en el servidor" → automáticamente entiendes por qué no puede tener `onClick` (no hay un usuario haciendo click ahí). Si entiendes "corre en el navegador" → entiendes por qué no puede acceder a la base de datos (sería darle al cliente las credenciales).

---

## Ejemplo 1 — Un Server Component real del proyecto

Abre [src/app/companies/page.tsx](../../src/app/companies/page.tsx). Es la lista de empresas:

```tsx
import Link from "next/link";

const companies = [
  { id: 1, name: "Latin Top Jobs" },
  { id: 2, name: "Tech Solutions" },
  { id: 3, name: "Code Factory" },
];

export default function CompaniesPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="flex items-center gap-2">
        <span className="...">Server Component</span>
      </header>

      <h1 className="mt-3 text-3xl font-bold ...">Empresas</h1>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {companies.map((company) => (
          <li key={company.id}>
            <Link href={`/companies/${company.id}`} className="...">
              {/* ... */}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Cosas que tienes que notar:

1. **No hay `"use client"` arriba.** Por eso es Server Component (default).
2. **No hay `useState`, `useEffect`, ni handlers.** No los necesita: solo arma HTML.
3. **El `.map()` corre en el servidor.** El navegador recibe los `<li>` ya generados, no la lógica del map.

> 💡 **Comprobación práctica:** levanta el dev server (`npm run dev`), abre `http://localhost:3000/companies`, click derecho → "Ver código fuente de la página" (NO "Inspeccionar"). Vas a ver los tres `<li>` ya en el HTML inicial. Eso es el Server Component trabajando.

---

## Ejemplo 2 — Un Server Component que sí "trabaja de verdad"

Ahora abre [src/app/companies/[id]/page.tsx](../../src/app/companies/[id]/page.tsx):

```tsx
import { notFound } from "next/navigation";
import { getCompanyByIdUseCase } from "@/features/companies/application/get-company-by-id.use-case";
import { CompanyDetail } from "@/features/companies/components/CompanyDetail";
import { parsePositiveIntParam } from "@/lib/routing/parse-positive-int-param";

type CompanyPageProps = {
  params: Promise<{ id: string }>;
};

// 👇 Mira esta palabra: async
export default async function CompanyPage({ params }: CompanyPageProps) {
  const { id } = await params;

  const companyId = parsePositiveIntParam(id);
  if (companyId === null) notFound();

  // 👇 await directamente en el componente. ¡Esto solo se puede en Server!
  const company = await getCompanyByIdUseCase({ id: companyId });
  if (!company) notFound();

  const serverMessage =
    "Este mensaje fue generado desde el Server Component de companies.";

  // 👇 Esto se ejecuta en el servidor: el navegador solo recibe el string final.
  const serverRenderedAt = new Date().toLocaleString("es-SV", {
    dateStyle: "medium",
    timeStyle: "medium",
  });

  return (
    <CompanyDetail
      company={company}
      serverMessage={serverMessage}
      serverRenderedAt={serverRenderedAt}
    />
  );
}
```

Aquí pasan **tres cosas que solo un Server Component puede hacer**:

1. **`async function` como componente.** En Client Components esto está prohibido por React. En Server Components es el patrón estándar para data fetching.
2. **`await getCompanyByIdUseCase(...)`** — está leyendo del repositorio mock. Si mañana eso fuera un `await db.query(...)` o un `await fetch("https://api...")`, **todo seguiría funcionando igual**, sin pasar por `useEffect`, sin estados de loading manuales.
3. **`new Date().toLocaleString(...)`** — el "ahora" es el momento en que el servidor renderiza la página. Por eso al recargar `/companies/1` el timestamp cambia: cada request se renderiza en el servidor de nuevo.

> 🧠 **Nota mental:** este patrón —`async` componente + `await` para datos— es uno de los grandes regalos del App Router. En Pages Router teníamos `getServerSideProps`, una función separada del componente, que devolvía `{ props: ... }`. Ahora la fetcheada vive **dentro** del componente, lo cual es muchísimo más limpio.

---

## Ejemplo 3 — Un Client Component real del proyecto

Ahora mira [src/features/companies/components/CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx):

```tsx
"use client";                  // 👈 ESTA LÍNEA es la frontera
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
  const [count, setCount] = useState(initialValue);   // 👈 hook = cliente

  function increment() { setCount((c) => c + 1); }
  function decrement() { setCount((c) => c - 1); }
  function reset()     { setCount(initialValue); }

  return (
    <section>
      {/* ... markup ... */}
      <button onClick={decrement}>−1</button>          {/* 👈 onClick = cliente */}
      <button onClick={reset}>Reset</button>
      <button onClick={increment}>+1</button>
    </section>
  );
}
```

Aquí ves los tres marcadores que **obligan** a que un componente sea de cliente:

1. **`"use client"`** en la primera línea (línea 1, antes de cualquier import).
2. **`useState`** — es un hook de React, solo funciona durante la hidratación en el navegador.
3. **`onClick`** — es un handler de DOM, solo se puede ligar a eventos en el navegador.

> 💡 **Comprobación práctica:** abre `http://localhost:3000/companies/1`, abre DevTools → pestaña "Sources" / "Fuentes", busca el archivo `CompanyCounter`. Vas a encontrar **JavaScript del componente entero** porque ese sí viaja al navegador. Si haces lo mismo buscando `CompaniesPage`, no lo vas a encontrar (no se envió porque no lo necesita el cliente).

---

## El "viaje" de cada tipo de componente

Para cerrar la idea, esta tabla mental:

```
┌─────────────────────────┐         ┌─────────────────────────┐
│      🟢 SERVER          │         │      🔵 CLIENT          │
├─────────────────────────┤         ├─────────────────────────┤
│ 1. Llega request        │         │ 1. Llega HTML inicial   │
│ 2. Next ejecuta JS      │         │ 2. Llega bundle JS      │
│ 3. Renderiza a HTML     │         │ 3. React hidrata        │
│ 4. Envía HTML al        │   ───►  │ 4. Estados/eventos      │
│    navegador            │         │    funcionan            │
│ 5. JS del componente    │         │ 5. Re-renders al        │
│    NO viaja             │         │    cambiar estado       │
└─────────────────────────┘         └─────────────────────────┘
```

Lo importante es esa flecha en el medio: el HTML del Server Component **es lo que envuelve** al Client Component. La página final que ve el usuario es una **mezcla** de ambos, pero solo el código del Client Component viaja como JavaScript.

> ⚠️ **Trampa común para Juniors:** "si todo lo importante pasa en el servidor, ¿el bundle de JS se va a vacío?" No. Next.js sigue enviando lo necesario para hidratar Client Components, navegar entre páginas, y ejecutar Suspense/transitions. Pero hace que el bundle sea **mucho más pequeño** que en una SPA tradicional, porque los componentes que solo arman HTML no se incluyen.

---

## "¿Y mis `console.log`?"

Esta es la pregunta que **siempre** sale en la primera semana. Te la contesto antes de que te confunda:

| Si pones un `console.log` en... | Aparece en... |
|---|---|
| Un Server Component | La **terminal** donde corre `npm run dev`. |
| Un Client Component (durante render inicial / SSR) | Aparece **en ambos**: terminal y consola del navegador. |
| Un Client Component (después de un click, evento, useEffect) | Solo en la **consola del navegador**. |

> 🧠 **Cómo lo lee mi cabeza de Senior:** si me pongo a debuggear y un `console.log` que esperaba ver en el browser solo aparece en la terminal, mi primera reacción es: "este componente no es Client Component, falta `"use client"`". Esa intuición vas a desarrollarla en pocos días.

---

## Recapitulando

Lo que te tienes que llevar de este capítulo:

1. **Server Components corren en el servidor**, generan HTML, no envían JS al cliente, y son el **default** del App Router.
2. **Client Components corren en el navegador**, tienen `useState`, `useEffect`, eventos del DOM, y **necesitan** `"use client"` en la primera línea.
3. Un Server Component puede ser **`async`** y hacer **`await`** para datos. Un Client Component **no** puede serlo.
4. El navegador siempre recibe HTML; la diferencia es **qué cantidad de JavaScript** lo acompaña.
5. Tu reflejo de debugging: si un log no aparece donde esperabas → revisa si el componente tiene o no `"use client"`.

➡️ Sigue con [02-directiva-use-client.md](02-directiva-use-client.md).
