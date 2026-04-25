# 03 — Archivos especiales: `page.tsx` y `layout.tsx`

> **Objetivo:** que entiendas qué hace exactamente cada uno de estos dos archivos, en qué se diferencian, cómo se relacionan, y por qué Next.js los trata como ciudadanos especiales.

---

## La regla mental rápida

Antes de explicártelos en detalle, quédate con esta foto mental:

- **`page.tsx`** = "**el contenido único** de esta URL". Cambia cuando navegas.
- **`layout.tsx`** = "**la envoltura** que rodea a `page.tsx` (y a las páginas hijas)". Persiste entre navegaciones.

Si vienes de webs viejas: `layout.tsx` es como tu `header + footer + sidebar`, `page.tsx` es lo que cambia en el medio.

---

## `page.tsx` — la UI de la ruta

### Qué es

Un componente React que se exporta **como `default export`** desde un archivo llamado **exactamente** `page.tsx` (o `page.jsx`, `page.js`).

Sin `page.tsx` dentro de una carpeta, **esa carpeta no genera una URL pública**. Es la regla más importante: una carpeta en `app/` solo se vuelve "ruta navegable" cuando contiene un `page.tsx`.

### Ejemplo del proyecto

[src/app/page.tsx](../../src/app/page.tsx):

```tsx
export default function HomePage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Home</h1>
      <p className="mt-4 text-gray-600">
        Esta página está siendo renderizada dentro del RootLayout.
      </p>
    </main>
  );
}
```

Cosas a notar:

1. **Es un componente React normal.** No tiene nada "raro" de Next.js.
2. **Se exporta como `default`.** Esto NO es opcional — Next.js solo recoge el `default export`.
3. **Le pongo nombre `HomePage`** aunque sea export default. No es obligatorio, pero ayuda en stack traces y en React DevTools.

### ¿Es Server Component o Client Component?

**Por defecto, todos los componentes en App Router son Server Components.**

Esto significa que `HomePage` se ejecuta **en el servidor** cuando llega un request, genera HTML, y ese HTML se manda al navegador. El navegador no ejecuta este código JavaScript a menos que lo conviertas en Client Component.

Verás un Server Component "asíncrono" más adelante (el de `/companies/[id]`), donde podemos hacer `await` directamente en el componente. Eso es exclusivo de Server Components.

> 🧠 **Por qué importa:** Server Components son la razón por la que App Router es tan poderoso. Te permiten hacer fetch a una BD desde el componente sin exponer credenciales al navegador, sin necesitar un endpoint API intermedio.

Si en algún momento necesitas estado, hooks, eventos del usuario (`onClick`, `useState`, `useEffect`), tienes que marcar el archivo como Client Component:

```tsx
"use client"; // 👈 primera línea del archivo

import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

No lo necesitamos aún en esta sección. Lo menciono para que no te sorprenda más adelante.

---

## `layout.tsx` — la envoltura compartida

### Qué es

Un componente React que **envuelve** a `page.tsx` y a cualquier ruta hija que esté por debajo en el árbol de carpetas.

Lo más importante: un `layout.tsx` recibe una prop especial llamada **`children`**, y **es obligatorio renderizarla**. Si no la renderizas, la página simplemente no aparece. Es el típico bug "veo el header pero no veo el contenido" cuando estás aprendiendo.

### Ejemplo del proyecto: el RootLayout

[src/app/layout.tsx](../../src/app/layout.tsx):

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next.js Fundamentos",
  description: "Aprendiendo Next.js con TypeScript y App Router",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <header className="border-b p-4">
          <nav className="font-semibold">Next.js Fundamentos</nav>
        </header>

        {children} {/* 👈 aquí se inyecta la página activa */}
      </body>
    </html>
  );
}
```

Hay **mucho** que explicar aquí. Vamos por partes.

### `<html>` y `<body>` viven en el RootLayout

El **layout raíz** (`app/layout.tsx`) es el **único** lugar donde declaras `<html>` y `<body>`. Es **obligatorio** y solo puede haber uno. Lo crea `create-next-app` por ti.

Los layouts anidados (`app/companies/layout.tsx` por ejemplo) **NO** repiten `<html>` y `<body>`. Solo añaden estructura JSX adicional.

> ⚠️ **Trampa de Junior:** querer poner un `<header>` global dentro de `app/page.tsx`. Si lo haces ahí, se renderiza solo en `/`. Si lo pones en `app/layout.tsx`, se renderiza en **todas** las rutas (`/`, `/about`, `/companies`, etc.). Por eso vive aquí.

### `import "./globals.css"`

Esto importa los estilos globales **una sola vez** desde el RootLayout. Si lo importas desde otros sitios, Next.js te suele tirar un warning. Lo correcto es: **CSS global solo en `app/layout.tsx`**.

### `metadata`: SEO declarativo

```tsx
export const metadata: Metadata = {
  title: "Next.js Fundamentos",
  description: "Aprendiendo Next.js con TypeScript y App Router",
};
```

Esta exportación especial reemplaza toda la antigua API de `<Head>` que se usaba en Pages Router. Next.js convierte automáticamente este objeto en `<title>` y `<meta>` dentro del HTML final.

Puedes exportarlo desde:

- Cualquier `layout.tsx` → metadata por defecto para todas las rutas debajo.
- Cualquier `page.tsx` → sobrescribe la metadata para esa ruta concreta.

Más adelante veremos `generateMetadata()` para metadata **dinámica** (por ejemplo, "el título de la página `/companies/1` es el nombre de la empresa 1").

### `children: React.ReactNode`

Esta es la prop mágica. Next.js le pasa al layout, en `children`, el árbol JSX de:

- el `page.tsx` activo si la ruta está en el segmento del layout, o
- el `layout.tsx` hijo + su `page.tsx` si la ruta está más abajo.

En otras palabras, `children` es **lo que cambia** cuando el usuario navega.

### `Readonly<{ children: React.ReactNode }>`

Es una mejora de TypeScript: marca la prop como solo-lectura. No es estrictamente necesario para que funcione, pero comunica intención y bloquea reasignaciones accidentales como `props.children = ...`.

---

## Cómo se combinan layout + page

Imagina que el usuario visita `/about`. Next.js **anida automáticamente** así:

```
RootLayout (app/layout.tsx)
  └── AboutPage (app/about/page.tsx)
```

El HTML resultante (simplificado) es:

```html
<html lang="es">
  <body>
    <header class="border-b p-4">
      <nav class="font-semibold">Next.js Fundamentos</nav>
    </header>
    <!-- aquí abajo va el contenido de AboutPage -->
    <main class="p-8">
      <h1>Sobre nosotros</h1>
      <p>Esta es mi primera ruta creada con App Router.</p>
    </main>
  </body>
</html>
```

Si ahora navega a `/companies/1`, el layout raíz **no se vuelve a montar** (no hace flicker, no pierde estado de scroll del header, etc.). Solo cambia el contenido bajo `children`. Esto es **persistencia de layouts**, una de las grandes mejoras del App Router.

---

## Layouts anidados (preview)

Aún no los usamos en este proyecto, pero te los muestro para que veas cómo escalan. Imagina que añades `app/companies/layout.tsx`:

```tsx
// src/app/companies/layout.tsx
export default function CompaniesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="grid grid-cols-[200px_1fr] gap-6">
      <aside className="border-r p-4">
        <p className="font-semibold">Filtros</p>
        {/* sidebar exclusivo de la sección Companies */}
      </aside>
      <div>{children}</div>
    </section>
  );
}
```

Con eso, cualquier ruta debajo de `/companies` (es decir `/companies`, `/companies/1`, `/companies/2`...) se vería envuelta así:

```
RootLayout
  └── CompaniesLayout
        └── (page activa)
```

Es composición pura y se siente natural cuando lo agarras.

---

## Tabla comparativa: `page.tsx` vs `layout.tsx`

| Aspecto | `page.tsx` | `layout.tsx` |
|---|---|---|
| Crea una URL | ✅ Sí | ❌ No, solo envuelve |
| Recibe `children` | ❌ No | ✅ Sí (obligatorio renderizarlo) |
| Default export obligatorio | ✅ Sí | ✅ Sí |
| Re-renderiza al navegar | ✅ Cambia | ❌ Persiste si la ruta sigue dentro del segmento |
| Puede ser `async` | ✅ Sí | ✅ Sí |
| Puede definir `metadata` | ✅ Sí (sobrescribe) | ✅ Sí (default para hijos) |
| `<html>` y `<body>` | ❌ Nunca | ✅ Solo en el RootLayout |

---

## Errores típicos de Junior con estos archivos

1. **Olvidarse de `default export`.**
   ```tsx
   // ❌ Esto NO funciona como page
   export function HomePage() { return <h1>Hi</h1>; }

   // ✅ Esto sí
   export default function HomePage() { return <h1>Hi</h1>; }
   ```

2. **No renderizar `{children}` en el layout.** La página queda invisible y el debugging es frustrante porque no hay error, simplemente no aparece nada.

3. **Poner `<html>` o `<body>` en layouts anidados.** Tira error en build. Solo el RootLayout los lleva.

4. **Importar `globals.css` en cada `page.tsx`.** No hace falta y Next.js puede quejarse. Una vez en el RootLayout es suficiente.

5. **Llamar al archivo `Page.tsx` con mayúscula.** Next.js es estricto con el nombre: tiene que ser `page.tsx` en minúsculas.

---

## Ejercicio mental

¿Qué pasaría en cada caso?

1. Borras `app/layout.tsx`. ¿Compila el proyecto?
2. Renombras `app/page.tsx` a `app/Page.tsx`. ¿Funciona la home?
3. Añades `app/about/layout.tsx` con un sidebar y `{children}`. ¿Qué rutas verán ese sidebar?

<details>
<summary>Respuestas</summary>

1. **No compila.** El RootLayout es obligatorio.
2. **No.** Next.js solo reconoce `page.tsx` exactamente con esa capitalización. Te quedarás sin home.
3. **Solo `/about` y cualquier sub-ruta de `/about` (por ejemplo `/about/team` si la creas).** El layout aplica a su carpeta y a las descendientes, no a hermanas.

</details>

---

## Recapitulando

1. `page.tsx` → contenido único de la ruta. Sin él, la URL no existe.
2. `layout.tsx` → envoltura compartida; recibe `children`; persiste al navegar.
3. **El RootLayout** (`app/layout.tsx`) es obligatorio y único; aloja `<html>`, `<body>`, los estilos globales y el `metadata` por defecto.
4. Por defecto **todo es Server Component**. Si necesitas hooks/eventos, marca `"use client"`.
5. Layouts anidados se componen automáticamente: cada `layout.tsx` envuelve a sus hijos, y los hijos pueden tener su propio layout.

➡️ Sigue con [04-rutas-anidadas-y-dinamicas.md](04-rutas-anidadas-y-dinamicas.md).
