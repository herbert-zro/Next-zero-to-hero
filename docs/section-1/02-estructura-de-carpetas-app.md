# 02 — La estructura de carpetas `/app`

> **Objetivo:** que entiendas la regla de oro de Next.js App Router: **la estructura de carpetas dentro de `app/` define las URLs de tu sitio**.

---

## La regla de oro

En Next.js App Router:

> Cada **carpeta** dentro de `app/` representa un **segmento de URL**.
> Dentro de cada carpeta, ciertos archivos con nombres reservados (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, etc.) le dicen a Next.js **qué hacer** en esa URL.

Eso es todo. No hay un objeto de configuración con `routes: [{ path: '/about', component: AboutPage }]` como había en React Router. Nada de eso. **El árbol de carpetas ES la configuración.**

---

## El árbol real de este proyecto

Esto es lo que tenemos hoy en [src/app/](../../src/app):

```
src/app/
├── favicon.ico
├── globals.css
├── layout.tsx                 ← layout raíz (envuelve toda la app)
├── page.tsx                   ← URL: /
├── about/
│   └── page.tsx               ← URL: /about
├── contact/
│   └── page.tsx               ← URL: /contact (placeholder)
└── companies/
    ├── page.tsx               ← URL: /companies
    └── [id]/
        └── page.tsx           ← URL: /companies/:id (dinámica)
```

Lee la columna de la derecha de arriba hacia abajo. Esa columna **es** el mapa de rutas de la app. No hay nada más.

> 🧠 **Nota mental:** lo bonito de esto es que cuando entra un dev nuevo al equipo, no tiene que abrir un archivo de configuración para saber qué rutas existen. Abre el folder y ya está.

---

## ¿`src/app/` o `app/` directamente?

Cuando pasas `--src-dir` a `create-next-app`, Next.js mete `app/` dentro de `src/`. Sin ese flag, `app/` queda en la raíz del proyecto, al lado de `package.json`.

| Opción | Pros | Contras |
|---|---|---|
| `src/app/` (lo que tenemos) | Raíz del proyecto limpia. Separa código de configuración. | Una capa extra al navegar. |
| `app/` en raíz | Menos profundidad. | Mezcla `app/`, `next.config.ts`, `tsconfig.json`, etc. |

**Funciona igual en ambos casos**. Es estética. En proyectos que crecen, casi siempre se prefiere `src/`.

---

## Los archivos especiales (vista panorámica)

Dentro de cualquier carpeta de `app/` puedes poner estos archivos. Cada uno tiene un significado para Next.js:

| Archivo | Para qué sirve | ¿Lo tenemos en este proyecto? |
|---|---|---|
| `page.tsx` | Define la **UI de la ruta**. Sin este archivo, la ruta no existe públicamente. | ✅ Sí, en varias rutas. |
| `layout.tsx` | Define un **layout compartido** que envuelve a `page.tsx` y a las rutas hijas. Persiste entre navegaciones. | ✅ Sí, en `app/layout.tsx` (raíz). |
| `loading.tsx` | UI de carga mostrada mientras se renderiza la ruta. Usa Suspense por debajo. | ❌ Aún no. |
| `error.tsx` | UI de error si algo revienta dentro de esa ruta. | ❌ Aún no. |
| `not-found.tsx` | UI cuando se llama a `notFound()` o no hay ruta que coincida. | ❌ Aún no (pero usamos `notFound()`). |
| `template.tsx` | Como `layout.tsx` pero **se re-monta** en cada navegación. | ❌ Aún no. |
| `route.ts` | Define un **API endpoint** (no una página). | ❌ Aún no. |

> 💡 **Lo importante ahora mismo:** sólo nos vamos a centrar en `page.tsx` y `layout.tsx`, que son los más críticos. Los demás los iremos viendo en secciones futuras conforme los necesitemos.

---

## Cómo se traducen carpetas a URLs (con ejemplos del proyecto)

Te lo voy a deletrear con cada caso real del repo:

### 1. Ruta raíz `/`

```
src/app/page.tsx       →  GET http://localhost:3000/
```

Solo con que exista `app/page.tsx`, Next.js sirve esa página como la home.

### 2. Ruta `/about`

```
src/app/about/page.tsx →  GET http://localhost:3000/about
```

Creamos la carpeta `about/`. Dentro, `page.tsx`. Listo. **No registramos nada en ningún archivo de configuración.**

### 3. Ruta `/companies`

```
src/app/companies/page.tsx →  GET http://localhost:3000/companies
```

Igual que arriba, una carpeta = un segmento de URL.

### 4. Ruta dinámica `/companies/:id`

```
src/app/companies/[id]/page.tsx →  GET http://localhost:3000/companies/123
```

Las **claves entre corchetes** son segmentos dinámicos. `[id]` significa "este segmento captura cualquier valor y me lo pasas como `id`". Lo veremos a fondo en el capítulo 04.

---

## Lo que NO entra en `app/`

Hay carpetas y archivos típicos de un proyecto que **no van** dentro de `app/`. En este proyecto verás dos:

```
src/
├── app/                    ← rutas + UI de páginas
├── features/               ← lógica de negocio por feature
│   └── companies/
│       ├── domain/
│       ├── infrastructure/
│       ├── application/
│       └── components/
└── lib/                    ← helpers genéricos reutilizables
    └── routing/
        └── parse-positive-int-param.ts
```

> 🧠 **Por qué separamos así:**
>
> - `app/` se ensucia rápido si metes ahí toda la lógica. Mejor dejarlo solo para "qué se renderiza en cada URL".
> - `features/` agrupa todo lo que pertenece a una capacidad del producto (por ejemplo "companies"): su entidad, su repositorio, sus casos de uso, sus componentes específicos.
> - `lib/` es para utilidades transversales que no pertenecen a ninguna feature en concreto (helpers de routing, formateo, fetch, etc.).
>
> **Esto NO es una imposición de Next.js.** Next.js solo te exige `app/`. Lo demás es una decisión de arquitectura nuestra.

Vas a ver concretamente:

- [src/features/companies/domain/company.entity.ts](../../src/features/companies/domain/company.entity.ts) — tipo `Company`.
- [src/features/companies/infrastructure/company.mock-repository.ts](../../src/features/companies/infrastructure/company.mock-repository.ts) — datos en memoria que simulan una BD.
- [src/features/companies/application/get-company-by-id.use-case.ts](../../src/features/companies/application/get-company-by-id.use-case.ts) — caso de uso.
- [src/features/companies/components/CompanyDetail.tsx](../../src/features/companies/components/CompanyDetail.tsx) — componente de UI.
- [src/lib/routing/parse-positive-int-param.ts](../../src/lib/routing/parse-positive-int-param.ts) — helper de validación.

Lo verás todo junto en el capítulo 04 cuando montemos `/companies/[id]`.

---

## El alias `@/*`

Repaso rápido. En [tsconfig.json](../../tsconfig.json) tenemos:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

Eso significa que en cualquier archivo puedes importar así:

```tsx
// ❌ Frágil — depende de cuántas carpetas para arriba estés
import { Company } from "../../../features/companies/domain/company.entity";

// ✅ Robusto — siempre apunta al mismo sitio
import { Company } from "@/features/companies/domain/company.entity";
```

Es la diferencia entre un import que se rompe cuando mueves un archivo y uno que sobrevive a refactors.

---

## Carpetas que NO crean ruta (preview)

Más adelante veremos que existen convenciones para **organizar carpetas sin que generen URL**:

- `app/(marketing)/page.tsx` → carpeta entre paréntesis = **route group**, no aparece en la URL.
- `app/_internal/helper.ts` → carpeta con guion bajo = **carpeta privada**, ignorada por el router.

No las usamos todavía. Solo te las nombro para que cuando las leas en docs de Next.js no te suene a chino.

---

## Ejercicio mental

Sin mirar el código, ¿podrías responder estas preguntas?

1. Si quisieras crear la ruta `/blog`, ¿qué archivo y qué carpeta crearías?
2. Si quisieras crear `/blog/hello-world` como una ruta estática, ¿y ahora?
3. Si quisieras `/blog/:slug` como ruta dinámica, ¿cómo se llamaría la carpeta?

<details>
<summary>Respuestas</summary>

1. `src/app/blog/page.tsx`.
2. `src/app/blog/hello-world/page.tsx`.
3. `src/app/blog/[slug]/page.tsx`.

</details>

---

## Recapitulando

1. **Cada carpeta dentro de `app/` = un segmento de URL.**
2. **Cada archivo especial (`page.tsx`, `layout.tsx`, etc.) tiene un rol fijo definido por Next.js.**
3. `src/app/` y `app/` funcionan igual; usar `src/` es solo organización.
4. El resto del código (lógica de negocio, helpers) **no va dentro de `app/`**, eso es decisión de arquitectura nuestra.
5. El alias `@/*` resuelve a `src/*` y te ahorra `../../../`.

➡️ Sigue con [03-archivos-especiales-page-y-layout.md](03-archivos-especiales-page-y-layout.md).
