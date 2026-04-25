# 03 — Cuándo usar cada uno (regla práctica)

> **Objetivo:** que tengas una **regla mental** que aplicar en tres segundos cada vez que crees un componente, y que sepas justificar tu decisión si alguien te pregunta en una code review.

---

## La regla de oro

> 🧠 **Server por defecto. Client cuando algo te lo exija.**

Si tuvieras que recordar una sola cosa, sería esa. Cada vez que creas un componente, la pregunta no es "¿este será server o client?", sino:

> "¿Hay alguna razón **concreta** por la que este componente **necesite** ser cliente?"

Si la respuesta es no → Server Component (sin `"use client"`).
Si la respuesta es sí → Client Component (con `"use client"`).

A continuación, las "razones concretas".

---

## Las 4 razones (las únicas) para marcar un componente como Client

Estas son las únicas razones legítimas. Si no estás en alguna de ellas, no marques `"use client"`.

### Razón 1 — Necesitas hooks de React (`useState`, `useEffect`, `useReducer`, `useRef`, `useContext`, etc.)

Cualquier hook de React **solo funciona en cliente**. La excepción es un grupo muy pequeño de hooks "isomorfos" que React diseñó para uso transversal (`use`, por ejemplo), pero los clásicos (`useState`, `useEffect`) son **exclusivamente cliente**.

Caso real del proyecto — [CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx):

```tsx
"use client";
import { useState } from "react";

export function CompanyCounter({ initialValue = 0 }) {
  const [count, setCount] = useState(initialValue);   // 👈 hook → obliga a client
  // ...
}
```

> 💡 **Pista visual:** si abres un archivo y ves `useState` o `useEffect` arriba, ya sabes — la primera línea **tiene que ser** `"use client";`.

---

### Razón 2 — Necesitas manejar eventos del DOM (`onClick`, `onChange`, `onSubmit`, etc.)

Los handlers de eventos solo se pueden ligar a elementos DOM en el navegador. En el servidor no hay DOM ni hay un usuario haciendo click.

Caso real del proyecto — [CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx):

```tsx
<button onClick={increment}>+1</button>     {/* 👈 onClick → cliente */}
<button onClick={decrement}>−1</button>
```

> ⚠️ **Trampa común:** un Junior a veces ve un `<form action={...}>` y piensa "esto tiene un handler, ¿es cliente?". **No necesariamente.** El atributo `action` puede ser una **Server Action** y entonces el `<form>` puede vivir perfectamente en un Server Component. La distinción es: `onClick`/`onChange` con función JS → cliente. `action` con Server Action → puede ser server.

---

### Razón 3 — Necesitas APIs exclusivas del navegador (`window`, `document`, `localStorage`, `navigator`, etc.)

En el servidor no existe `window`. Cualquier código que lo toque tiene que vivir en cliente.

```tsx
"use client";
import { useEffect, useState } from "react";

export function ScreenWidth() {
  const [w, setW] = useState(0);

  useEffect(() => {
    setW(window.innerWidth);                 // 👈 window → cliente
    const onResize = () => setW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return <span>Ancho: {w}px</span>;
}
```

> 🧠 **Patrón importante:** observa que `window.innerWidth` se llama dentro de `useEffect`, no directamente en el cuerpo del componente. Eso es porque incluso siendo un Client Component, durante el **SSR inicial** (la primera renderización en servidor) `window` tampoco existe — el componente se renderiza primero en el servidor, manda HTML, y solo después hidrata. `useEffect` no corre en el servidor, así que ahí es seguro.

---

### Razón 4 — Vas a usar librerías que internamente dependen del navegador

Muchas librerías populares (mapas, gráficos, drag-and-drop, animaciones complejas, editores ricos) usan `window`, `document` o APIs del DOM por debajo. Aunque tú no las uses directamente, ellas sí.

Ejemplos típicos:

- `framer-motion` (animaciones avanzadas con gestos del DOM)
- `react-dnd` (drag and drop)
- `chart.js`, `recharts` (gráficos basados en canvas/SVG con interacción)
- `monaco-editor` (editor de código)
- `mapbox-gl`, `leaflet` (mapas)

Patrón típico:

```tsx
"use client";
import { motion } from "framer-motion";

export function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {children}
    </motion.div>
  );
}
```

> 💡 **Pista práctica:** si al usar una librería te aparece un error tipo *"window is not defined"* o *"document is not defined"* durante el build o el primer render → casi seguro necesitas envolver eso en un Client Component (o usar el dynamic import con `ssr: false`).

---

## Si NO estás en ninguno de esos 4 casos, **es Server Component**

Lo que sigue es una lista de cosas que **NO** te obligan a usar `"use client"` aunque tu instinto de dev React te diga que sí:

| Cosa que parece "interactiva" | Sigue siendo Server Component |
|---|---|
| Mapear un array y renderizar `<li>`. | ✅ Sí, server. (Ejemplo: [companies/page.tsx](../../src/app/companies/page.tsx)) |
| Hacer condicional `if (x) ... else ...` en el JSX. | ✅ Sí, server. |
| Pintar la fecha actual con `new Date()`. | ✅ Sí, server. (Se renderiza en el momento del request.) |
| Hacer `await fetch(...)` o `await db.query(...)`. | ✅ Sí, server. **De hecho es uno de los superpoderes del server.** |
| Usar `<Link>` de `next/link`. | ✅ Sí, server. (`<Link>` por dentro tiene su propia lógica para hacer prefetch del lado cliente, tú no tienes que pensar en eso.) |
| Aplicar clases de Tailwind/CSS. | ✅ Sí, server. CSS es estático. |
| Renderizar imágenes con `<Image>` de `next/image`. | ✅ Sí, server. |

> 🧠 **Mensaje de Senior:** repite conmigo — "Pintar HTML no es interactividad. Interactividad es **el usuario haciendo cosas que cambien el estado del DOM en su navegador**". Mientras solo "pintes", estás en territorio server.

---

## Aplicando la regla a los componentes del proyecto

Vamos a recorrer los cuatro componentes de la sección y justificar cada decisión.

### 🟢 [src/app/companies/page.tsx](../../src/app/companies/page.tsx) — Server Component

- ¿Hooks? No.
- ¿Eventos del DOM? No (los `<Link>` no son `onClick`, son navegación interna de Next).
- ¿APIs del browser? No.
- ¿Librerías browser-only? No.

**Decisión:** Server Component. ✅ Sin `"use client"`. Solo arma HTML.

---

### 🟢 [src/app/companies/[id]/page.tsx](../../src/app/companies/[id]/page.tsx) — Server Component

- ¿Hooks? No.
- ¿Eventos del DOM? No.
- ¿APIs del browser? No.
- ¿Librerías browser-only? No.
- **Bonus:** es `async` y hace `await getCompanyByIdUseCase(...)`. Esto **solo se puede en server**.

**Decisión:** Server Component. ✅ Sin `"use client"`. Hace data fetching.

---

### 🟢 [src/features/companies/components/CompanyDetail.tsx](../../src/features/companies/components/CompanyDetail.tsx) — Server Component

- ¿Hooks? No.
- ¿Eventos del DOM? No.
- ¿APIs del browser? No.
- ¿Librerías browser-only? No.
- **Detalle:** importa a `CompanyCounter` (que es cliente) y le pasa props. **Esto está perfectamente bien.** Un Server Component PUEDE renderizar un Client Component. Lo veremos en detalle en el archivo 04.

**Decisión:** Server Component. ✅ Sin `"use client"`. Solo recibe props del padre y renderiza, intercalando un componente cliente.

---

### 🔵 [src/features/companies/components/CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx) — Client Component

- ¿Hooks? **Sí, `useState`.**
- ¿Eventos del DOM? **Sí, `onClick` en los botones.**
- ¿APIs del browser? No directamente, pero como ya tenemos hooks y eventos, no hace falta más.

**Decisión:** Client Component. ✅ Con `"use client"` en línea 1.

---

## El árbol de decisión, en formato práctico

Cada vez que vayas a crear un componente, recorre este árbol:

```
¿Necesitas useState / useEffect / useRef / useContext / useReducer?
│
├── SÍ ─► Client Component
│         (use client + hooks)
│
└── NO ─► ¿Necesitas onClick / onChange / onSubmit (con función JS)?
          │
          ├── SÍ ─► Client Component
          │         (use client + handlers)
          │
          └── NO ─► ¿Usas window / document / localStorage / navigator?
                    │
                    ├── SÍ ─► Client Component
                    │         (use client + APIs del browser)
                    │
                    └── NO ─► ¿La librería que usas es browser-only?
                              │
                              ├── SÍ ─► Client Component
                              │         (use client wrapper)
                              │
                              └── NO ─► 🟢 SERVER COMPONENT
                                        (sin "use client")
```

> 💡 **Tip de Senior:** este flujo lo aplico mentalmente en menos de 5 segundos cada vez que toco un archivo nuevo. Con la práctica, deja de ser un árbol y se vuelve un reflejo.

---

## Anti-patrones que verás (y que NO debes copiar)

### Anti-patrón 1 — `"use client"` en archivos que no lo necesitan

```tsx
// ❌ Mal: este componente no usa nada de cliente
"use client";

export function CompanyName({ name }: { name: string }) {
  return <h2 className="text-xl font-bold">{name}</h2>;
}
```

**Problema:** estás enviando JS al navegador para algo que es HTML estático. Engordas el bundle sin razón.

**Fix:** quita la directiva.

```tsx
// ✅ Bien
export function CompanyName({ name }: { name: string }) {
  return <h2 className="text-xl font-bold">{name}</h2>;
}
```

---

### Anti-patrón 2 — Marcar como cliente la página entera por una pieza interactiva

```tsx
// ❌ Mal: toda la página es cliente solo porque hay un contador en una esquina
"use client";
import { useState } from "react";

export default function CompanyPage() {
  const [count, setCount] = useState(0);
  // ... y debajo 200 líneas de JSX que no necesitan ser cliente
}
```

**Problema:** todo ese HTML "estático" ahora viaja como JavaScript al navegador.

**Fix:** extrae **solo** la pieza interactiva a su propio Client Component, y mantén el resto en Server.

```tsx
// ✅ Bien — el patrón del proyecto
// page.tsx → Server Component
// CompanyCounter.tsx → Client Component (solo lo interactivo)
```

---

### Anti-patrón 3 — `useEffect` para leer datos cuando podía haberse hecho en Server

```tsx
// ❌ Mal — código tipo SPA tradicional
"use client";
import { useEffect, useState } from "react";

export function CompanyList() {
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    fetch("/api/companies").then(r => r.json()).then(setCompanies);
  }, []);

  return <ul>{companies.map(c => <li key={c.id}>{c.name}</li>)}</ul>;
}
```

**Problemas:**
1. El usuario ve un flash de "lista vacía" antes del fetch.
2. Cargas un endpoint adicional cuando podías leer desde el server directamente.
3. Bundle más grande (cliente carga lógica de fetching que no necesitaba).

**Fix:** hazlo en Server Component:

```tsx
// ✅ Bien
import { findAllCompanies } from "@/features/companies/infrastructure/company.mock-repository";

export default async function CompaniesPage() {
  const companies = await findAllCompanies();
  return <ul>{companies.map(c => <li key={c.id}>{c.name}</li>)}</ul>;
}
```

> 🧠 **Mantra de Senior:** *"si los datos no cambian con la interacción del usuario, fetcheálos en el servidor. Si cambian, considera Server Actions o mutaciones específicas en cliente. Solo en último caso, `useEffect` + `fetch`."*

---

## Recapitulando

Lo que te tienes que llevar de este capítulo:

1. **Server por defecto.** Solo agregas `"use client"` cuando una de las 4 razones (hooks, eventos, APIs del browser, librerías browser-only) te obligue.
2. Mapear arrays, condicionales, fechas, fetch, `<Link>`, `<Image>`, Tailwind → todo eso es Server.
3. Si vas a marcar un componente como cliente, **marca solo la pieza pequeña** que lo necesita, no la página entera.
4. **Extrae** la interactividad a un componente hijo y déjalo importado desde un padre Server. Eso es exactamente lo que hace [CompanyDetail.tsx](../../src/features/companies/components/CompanyDetail.tsx) con [CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx).
5. **No uses `useEffect` + `fetch` para datos iniciales** si puedes leerlos en Server. Solo hazlo cuando los datos dependan de algo que solo existe en cliente (interacción, geolocalización, etc.).

➡️ Sigue con [04-composicion-server-importando-client.md](04-composicion-server-importando-client.md).
