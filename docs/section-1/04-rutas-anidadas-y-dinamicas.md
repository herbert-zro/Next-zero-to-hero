# 04 — Rutas anidadas y dinámicas `[id]`

> **Objetivo:** que termines este archivo sabiendo crear rutas como `/companies` y `/companies/123` desde cero, validar parámetros, manejar 404 y entender por qué los `params` ahora son una `Promise`.

Este es el capítulo más largo de la sección porque aquí aterrizan **todos** los conceptos anteriores: estructura de carpetas, `page.tsx`, Server Components, separación por feature... todo junto.

---

## 1. Rutas anidadas — el caso simple

"Anidada" suena rebuscado, pero solo significa que la URL tiene **más de un segmento**: `/companies` (un segmento), `/companies/123` (dos segmentos), `/admin/users/profile` (tres segmentos).

En App Router se traduce de forma directa al filesystem:

| URL | Carpetas y archivos |
|---|---|
| `/about` | `app/about/page.tsx` |
| `/companies` | `app/companies/page.tsx` |
| `/admin/users` | `app/admin/users/page.tsx` |
| `/admin/users/profile` | `app/admin/users/profile/page.tsx` |

No hay magia. Carpeta dentro de carpeta.

### Ejemplo del proyecto: `/about`

[src/app/about/page.tsx](../../src/app/about/page.tsx):

```tsx
export default function AboutPage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Sobre nosotros</h1>
      <p className="mt-4 text-gray-600">
        Esta es mi primera ruta creada con App Router.
      </p>
    </main>
  );
}
```

Para que esta ruta existiera **bastó con crear la carpeta `about/` y meter dentro `page.tsx`**. No hay que registrar nada en ningún sitio.

### Ejemplo del proyecto: `/companies`

[src/app/companies/page.tsx](../../src/app/companies/page.tsx):

```tsx
import Link from "next/link";

const companies = [
  { id: 1, name: "Latin Top Jobs" },
  { id: 2, name: "Tech Solutions" },
  { id: 3, name: "Code Factory" },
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
```

Hay un detalle nuevo: `import Link from "next/link"`.

#### `<Link>` en lugar de `<a>` — la regla

En Next.js, **siempre que enlaces a una ruta interna usa `<Link>`**, no `<a>`. La diferencia técnica:

| Aspecto | `<a href="/companies/1">` | `<Link href="/companies/1">` |
|---|---|---|
| Navegación | **Recarga toda la página** | Navegación cliente, sin recarga |
| Prefetch automático | ❌ | ✅ Cuando el link aparece en pantalla |
| Persistencia de layouts | ❌ Todo se reconstruye | ✅ Solo cambia lo necesario |

`<Link>` es lo que hace que tu app se sienta "instantánea". Por debajo, `<Link>` igual renderiza un `<a>`, pero intercepta el click para navegar sin recarga.

> ⚠️ **Para enlaces externos** (`https://google.com`) sí usas `<a>`. `<Link>` es solo para rutas internas.

---

## 2. Rutas dinámicas con `[id]`

Lo siguiente que necesitamos es: **una página de detalle por cada empresa**. No vamos a crear `app/companies/1/page.tsx`, `app/companies/2/page.tsx`, ... porque sería absurdo. Lo que queremos es un **único archivo** que sirva para cualquier ID.

### La convención: corchetes en el nombre de la carpeta

```
src/app/companies/[id]/page.tsx
```

`[id]` significa: "este segmento es **dinámico**, captura cualquier valor que venga aquí, y dentro del componente lo voy a poder leer como `params.id`".

| URL | `params.id` |
|---|---|
| `/companies/1` | `"1"` |
| `/companies/42` | `"42"` |
| `/companies/abc` | `"abc"` |
| `/companies/` (sin nada) | **NO** entra a `[id]/page.tsx`, entra a `companies/page.tsx` |

> 🧠 **Detalle clave:** `params.id` siempre es **`string`**. Aunque la URL parezca un número, llega como cadena. Si necesitas un número, lo conviertes (y validas) tú.

### El archivo real del proyecto

[src/app/companies/[id]/page.tsx](../../src/app/companies/[id]/page.tsx):

```tsx
import { notFound } from "next/navigation";
import { CompanyDetail } from "@/features/companies/components/CompanyDetail";
import { getCompanyByIdUseCase } from "@/features/companies/application/get-company-by-id.use-case";
import { parsePositiveIntParam } from "@/lib/routing/parse-positive-int-param";

type CompanyDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CompanyDetailPage({
  params,
}: CompanyDetailPageProps) {
  const { id } = await params;

  const companyId = parsePositiveIntParam(id);

  if (companyId === null) {
    notFound();
  }

  const company = await getCompanyByIdUseCase({
    id: companyId,
  });

  if (!company) {
    notFound();
  }

  return (
    <main className="p-8">
      <CompanyDetail company={company} />
    </main>
  );
}
```

Aquí pasan **muchas** cosas. Vamos línea por línea.

### 2.1. `type CompanyDetailPageProps`

```tsx
type CompanyDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};
```

`params` es la prop que Next.js inyecta automáticamente a las páginas dinámicas. **Y desde Next.js 15, es una `Promise`**.

> ⚠️ **Cambio importante respecto a tutoriales viejos:** antes (Next.js ≤ 14), `params` era un objeto plano: `params: { id: string }`. Ahora es `Promise<{ id: string }>` y tienes que `await`-earlo. Esto se hizo para alinear el ciclo de vida con `searchParams` y otras async APIs (cookies, headers...) y permitir más optimizaciones internas. Si copias código de Stack Overflow de antes de 2024, te chocarás con esto.

### 2.2. `async function CompanyDetailPage`

```tsx
export default async function CompanyDetailPage({
  params,
}: CompanyDetailPageProps) {
  const { id } = await params;
  // ...
}
```

Tres cosas se juntan aquí:

1. **`async function`** — solo posible en un Server Component. Sería un error si esto fuera Client Component (`"use client"`). Como no marcamos nada, es Server Component por defecto.
2. **`await params`** — desempaqueta la promesa para obtener `{ id: "1" }`.
3. **Destructuring `{ id }`** — el nombre `id` viene **del nombre de la carpeta** `[id]`. Si la carpeta se llamara `[companyId]`, harías `const { companyId } = await params`.

### 2.3. Validar el parámetro

```tsx
const companyId = parsePositiveIntParam(id);

if (companyId === null) {
  notFound();
}
```

Aquí aplicamos defensa en profundidad. Recuerda: `id` viene como **string**, y un usuario puede teclear cualquier cosa: `/companies/abc`, `/companies/-5`, `/companies/0`, `/companies/3.14`. **Todas esas URLs entran a este componente**.

Por eso usamos un helper genérico, [src/lib/routing/parse-positive-int-param.ts](../../src/lib/routing/parse-positive-int-param.ts):

```ts
export function parsePositiveIntParam(value: string): number | null {
  const parsedValue = Number(value);

  if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
    return null;
  }

  return parsedValue;
}
```

Este helper:

- Devuelve `null` si la cadena no es un entero positivo válido.
- Devuelve el número parseado si todo va bien.

> 🧠 **Por qué un helper aparte y no inline:**
>
> - Lo vas a necesitar en muchas rutas dinámicas.
> - Es **fácil de testear** (input → output, sin dependencias).
> - Vive en `lib/routing/`, no en `features/companies/`, porque **no es lógica de negocio de companies** — es validación de URL genérica.

### 2.4. `notFound()` — la forma idiomática de mostrar 404

```tsx
if (companyId === null) {
  notFound();
}
```

`notFound()` viene de `next/navigation`. Cuando lo llamas:

1. Detiene la renderización de este componente (es como un `throw` interno).
2. Next.js renderiza el archivo `not-found.tsx` más cercano en el árbol.
3. Si no hay ningún `not-found.tsx`, usa la 404 por defecto de Next.js.
4. El status HTTP de la respuesta es **404**, no 200. Importante para SEO.

> 💡 **Cuándo llamar `notFound()`:**
>
> - El parámetro de URL no es válido (no parsea, formato incorrecto).
> - El recurso solicitado no existe en la BD.
> - El usuario no tiene permiso para verlo (a veces se prefiere `notFound()` sobre `403` para no filtrar la existencia del recurso).

> ⚠️ **No es `return notFound()`**, es solo `notFound()`. La función ya hace `throw` por dentro. No le pongas `return` delante porque, aunque funciona, da la impresión de que devuelve algo.

### 2.5. Llamar al caso de uso

```tsx
const company = await getCompanyByIdUseCase({ id: companyId });

if (!company) {
  notFound();
}
```

Aquí entra la separación por features. **El componente no habla con el repositorio directamente**. Llama a un *caso de uso*, que es la capa de aplicación.

[src/features/companies/application/get-company-by-id.use-case.ts](../../src/features/companies/application/get-company-by-id.use-case.ts):

```ts
import { findCompanyById } from "../infrastructure/company.mock-repository";

type GetCompanyByIdInput = {
  id: number;
};

export async function getCompanyByIdUseCase({ id }: GetCompanyByIdInput) {
  return findCompanyById(id);
}
```

Hoy parece tonto: el caso de uso solo llama al repositorio. Pero ese hueco existe **a propósito**, porque más adelante ahí van validaciones, autorización, logging, manejo de cache, etc.

[src/features/companies/infrastructure/company.mock-repository.ts](../../src/features/companies/infrastructure/company.mock-repository.ts):

```ts
import type { Company } from "../domain/company.entity";

const companies: Company[] = [
  { id: 1, name: "Latin Top Jobs", description: "Plataforma de gestión de candidatos y procesos." },
  { id: 2, name: "Tech Solutions", description: "Empresa de soluciones tecnológicas." },
  { id: 3, name: "Code Factory", description: "Empresa enfocada en desarrollo de software." },
];

export async function findCompanyById(id: number): Promise<Company | null> {
  return companies.find((company) => company.id === id) ?? null;
}

export async function findAllCompanies(): Promise<Company[]> {
  return companies;
}
```

Es un **repositorio mock**: simula una BD con un array en memoria. Cuando reemplacemos la BD real (Postgres, Mongo, Prisma...), **solo este archivo cambia**, todo lo demás se queda igual. Esa es la idea.

[src/features/companies/domain/company.entity.ts](../../src/features/companies/domain/company.entity.ts):

```ts
export type Company = {
  id: number;
  name: string;
  description: string;
};
```

La **entidad** es el contrato que viaja entre las capas. Quien consuma `Company` no necesita saber si viene de la BD, de un mock o de un servicio externo.

### 2.6. Renderizar con un componente de presentación

```tsx
return (
  <main className="p-8">
    <CompanyDetail company={company} />
  </main>
);
```

[src/features/companies/components/CompanyDetail.tsx](../../src/features/companies/components/CompanyDetail.tsx):

```tsx
import type { Company } from "../domain/company.entity";

type CompanyDetailProps = {
  company: Company;
};

export function CompanyDetail({ company }: CompanyDetailProps) {
  return (
    <section>
      <h1 className="text-3xl font-bold">{company.name}</h1>
      <p className="mt-4 text-gray-600">{company.description}</p>
      <p className="mt-4 text-sm text-gray-500">ID interno: {company.id}</p>
    </section>
  );
}
```

Componente "tonto" de presentación: recibe data, pinta UI. Cero lógica. Cero acceso a BD. Cero acceso a `params`. Esto lo hace **fácil de testear y reutilizar**.

> 🧠 **Patrón mental que vas a ver una y otra vez:**
>
> 1. `page.tsx` → orquesta: lee `params`, valida, llama al caso de uso, decide si 404, pasa la data al componente.
> 2. `useCase` → ejecuta la lógica de negocio.
> 3. `repository` → habla con el origen de datos.
> 4. Componente de presentación → solo pinta props.
>
> Es la versión "ligera" de Clean Architecture y te va a salvar la vida cuando el proyecto crezca.

---

## 3. El flujo completo de un request a `/companies/2`

Para que veas todo conectado, este es el viaje de un request real:

```
🌐 Usuario abre /companies/2 en el navegador
   │
   ▼
🛣️  Next.js mira el árbol app/
   ├── matchea companies/[id]/page.tsx
   └── inyecta params = Promise<{ id: "2" }>
   │
   ▼
🖥️  Server Component CompanyDetailPage se ejecuta en el servidor:
   ├── await params         → { id: "2" }
   ├── parsePositiveIntParam("2") → 2
   ├── getCompanyByIdUseCase({ id: 2 })
   │     └── findCompanyById(2)
   │           └── companies.find(c => c.id === 2)
   │                 → { id: 2, name: "Tech Solutions", description: "..." }
   ├── company existe → no llama notFound()
   └── renderiza <CompanyDetail company={company} />
   │
   ▼
🧱 Next.js compone:
   RootLayout
     └── CompanyDetailPage
           └── CompanyDetail
   │
   ▼
📤 Server manda HTML al navegador
   │
   ▼
👀 Usuario ve la página
```

Si el usuario hubiera puesto `/companies/abc`:

```
🛣️ Match: companies/[id]/page.tsx (sí, "abc" es un valor válido para [id])
🖥️ parsePositiveIntParam("abc") → null
   notFound()
📤 Server manda HTML del 404 con status 404
```

Si hubiera puesto `/companies/999` (id que no existe):

```
🛣️ Match: companies/[id]/page.tsx
🖥️ parsePositiveIntParam("999") → 999
   getCompanyByIdUseCase({ id: 999 }) → null
   notFound()
📤 Server manda HTML del 404 con status 404
```

---

## 4. Otros tipos de segmentos dinámicos (preview)

Por completitud, te los nombro. No los usamos en el proyecto todavía:

| Sintaxis | Significado | Ejemplo de URL que matchea |
|---|---|---|
| `[id]` | Un solo segmento dinámico | `/companies/123` |
| `[...slug]` | **Catch-all** — captura uno o más segmentos | `/docs/a/b/c` → `slug = ["a","b","c"]` |
| `[[...slug]]` | **Catch-all opcional** — incluye también el caso vacío | `/docs` → `slug = undefined` |

Los irás conociendo conforme los necesites. La idea es la misma: corchetes en el nombre de la carpeta.

---

## 5. Errores típicos de Junior con rutas dinámicas

1. **Olvidar el `await` en `params`.**
   ```tsx
   // ❌ TS te va a tirar error: "Property 'id' does not exist on type 'Promise<...>'"
   const { id } = params;

   // ✅
   const { id } = await params;
   ```

2. **Asumir que `params.id` es número.**
   Siempre es `string`. Aunque la URL parezca numérica.

3. **No validar el parámetro.**
   Si haces `Number(params.id)` directamente y alguien manda `/companies/abc`, te queda `NaN` y luego una consulta a BD con `NaN`. Valida siempre.

4. **Hacer `if (!company) return null` en lugar de `notFound()`.**
   Devolver `null` deja la página en blanco con status 200. Para un caso "no existe", lo correcto es `notFound()` con 404 real.

5. **Usar `<a>` en lugar de `<Link>` para navegación interna.**
   Pierdes prefetch, recargas la página entera, layouts se vuelven a montar. Lento y peor UX.

6. **Llamar a un Client Hook (`useState`, `useEffect`...) dentro del Server Component.**
   Crash inmediato. Si necesitas hooks de React, marca el componente como `"use client"`.

---

## 6. Ejercicio guiado para fijar conocimientos

Sin tocar el código, intenta responder:

1. ¿Qué pasa si visito `/companies/0`? ¿Por qué?
2. ¿Qué pasa si visito `/companies/-3`?
3. ¿Qué pasa si visito `/companies/2.5`?
4. Si la carpeta dinámica se llamara `[companyId]` en vez de `[id]`, ¿qué línea(s) cambiarían en `page.tsx`?
5. ¿Por qué la entidad `Company` está en `domain/` y no en `infrastructure/`?

<details>
<summary>Respuestas</summary>

1. **404.** `parsePositiveIntParam("0")` devuelve `null` porque exige `> 0`.
2. **404.** `parsePositiveIntParam("-3")` devuelve `null`.
3. **404.** `Number.isInteger(2.5)` es `false`, así que el helper devuelve `null`.
4. Cambiarías `Promise<{ id: string }>` por `Promise<{ companyId: string }>`, y el `const { id } = await params` por `const { companyId } = await params`. Lo demás no se toca.
5. Porque la **entidad** representa el concepto del negocio (qué es una empresa), independientemente de cómo se persista. La **infraestructura** es la que sabe cómo guardarla/recuperarla. Si la entidad viviera en infraestructura, las otras capas dependerían de un detalle técnico, y eso es lo que queremos evitar.

</details>

---

## Recapitulando la sección entera

Cierra los ojos y, sin mirar, deberías poder explicar:

1. Cómo arrancar un proyecto con `create-next-app` y qué te da.
2. Por qué la carpeta `app/` es el **mapa de rutas** de la aplicación.
3. La diferencia entre `page.tsx` y `layout.tsx`, y por qué solo uno crea URL.
4. Cómo crear rutas anidadas (carpeta dentro de carpeta) y dinámicas (`[id]`).
5. Cómo leer `params` en Next.js 15+, validarlos, y manejar 404 con `notFound()`.
6. Por qué separamos UI (`app/`) de lógica de negocio (`features/`) y de utilidades (`lib/`).

Si todas las casillas marcan ✅, has terminado la Sección 1.

🎯 **Ya puedes pasar a la Sección 2** (cuando esté disponible) sabiendo que tienes los cimientos sólidos del App Router.
