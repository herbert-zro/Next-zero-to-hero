# 02 — La directiva `"use client"`

> **Objetivo:** entender qué hace exactamente esa línea, dónde va, qué efectos tiene en el árbol de componentes y cuáles son los errores típicos al usarla mal.

---

## ¿Qué es una "directiva" en este contexto?

Una **directiva** es un string literal que aparece como **primera instrucción del archivo** y le dice al compilador que trate ese archivo de manera especial. JavaScript ya tenía una desde hace años: `"use strict";`. React introdujo dos nuevas: `"use client"` y `"use server"`.

En este capítulo nos enfocamos en `"use client"`. Aquí está, en su único uso real del proyecto, en [src/features/companies/components/CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx) (línea 1):

```tsx
"use client";                          // 👈 línea 1, sin imports antes
import { useState } from "react";

// ... resto del componente
```

> ⚠️ **Detalle no negociable:** la directiva tiene que ir **antes de cualquier import**. Si pones un import arriba y la directiva debajo, **no funciona** y el compilador te grita.

---

## ¿Qué le dice exactamente al compilador?

Cuando Next.js compila tu proyecto, ve `"use client"` y trata ese archivo (y todo lo que ese archivo importe que sea componente) como código que va al **bundle del navegador**.

Concretamente:

1. **El archivo se incluye en el bundle de cliente.** Su JS se envía al navegador.
2. **Se permite usar APIs de cliente.** `useState`, `useEffect`, `onClick`, `window`, `localStorage`, etc.
3. **Se prohíben patrones de servidor.** No puedes hacer `async function MyComponent()`, no puedes acceder al filesystem, no puedes leer secrets del entorno.
4. **Se establece la frontera (boundary) cliente/servidor.** Cualquier componente que se importe **desde** este archivo se considera también cliente. Más sobre esto abajo.

> 🧠 **Mentalidad correcta:** `"use client"` no significa "este componente solo corre en cliente". Significa **"a partir de aquí, todo es cliente"**. Es una **frontera**, no una etiqueta puntual.

---

## La regla del "boundary" (frontera)

Esta es la idea más sutil de toda la sección. Léela despacio.

Cuando marcas un archivo con `"use client"`:

- **Ese archivo es cliente.** ✅
- **Todos los archivos que ese archivo importa**, si son componentes, **también son tratados como cliente**, incluso si no tienen `"use client"`.

Por eso normalmente solo necesitas poner `"use client"` en la **raíz del subárbol cliente**, no en cada archivo de ese subárbol.

Ejemplo conceptual:

```
SomePage (Server)
└── Sidebar (Server)
    └── UserMenu  ← "use client"  ⬇ todo lo de aquí abajo es cliente
        ├── DropdownItem    (cliente, sin necesidad de directiva)
        └── Avatar          (cliente, sin necesidad de directiva)
```

`DropdownItem` y `Avatar` no necesitan declarar `"use client"`; lo heredan de su padre. Si los importaras desde `SomePage` directamente, ahí sí estarían en lado servidor.

> 💡 **Tip de Senior:** mantener un solo archivo con `"use client"` y que ese archivo agrupe la interactividad es la práctica recomendada. Cuanto más alta la frontera, más componentes pueden quedarse del lado servidor (ahorras JS al navegador).

---

## Lo que NO puedes hacer en un archivo con `"use client"`

| Cosa | ¿Por qué no? |
|---|---|
| `export default async function Page() { ... }` | React no permite componentes async en cliente. Te explota en runtime. |
| `import fs from "fs"` | El módulo `fs` solo existe en Node.js. En el bundle del navegador no hay filesystem. |
| Acceder a `process.env.MI_SECRETO` | Cualquier cosa que pongas aquí se vuelve **pública**. Solo `NEXT_PUBLIC_*` viaja al cliente, y por algo se llaman así. |
| Importar y llamar a un repositorio que toca DB | El cliente no debería tener credenciales ni conexión directa a la base de datos. |

> ⚠️ **Trampa común — el mito del "cliente no recibe el código":** un Junior a veces piensa "bueno, marco `"use client"` y meto la query a la base de datos, total el código corre en el cliente". **No.** Si haces eso, el código del fetch a la DB se incluye en el bundle de JavaScript y queda **leíble** para cualquiera que abra DevTools. Y peor: las credenciales que uses también. Por eso Next directamente te lo bloquea.

---

## Lo que SÍ puedes hacer (y por qué solo aquí)

```tsx
"use client";
import { useState, useEffect } from "react";

export function ScrollPosition() {
  const [y, setY] = useState(0);

  useEffect(() => {
    const handler = () => setY(window.scrollY);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return <div>Scroll Y: {y}px</div>;
}
```

- ✅ `useState` — estado local en el navegador.
- ✅ `useEffect` — efecto que corre tras la hidratación.
- ✅ `window` — solo existe en el navegador.
- ✅ `addEventListener` — DOM API.

Cualquiera de las cuatro líneas anteriores en un Server Component te tira un error claro como `useState is not a function` o `window is not defined`.

---

## Errores típicos (y cómo leerlos)

### Error 1 — Usaste un hook sin `"use client"`

Texto típico:

```
Error: useState only works in Client Components.
Add the "use client" directive at the top of the file to use it.
```

> 🧠 **Cómo leerlo:** Next te lo dice literal. Vas al archivo, agregas `"use client";` como primera línea, listo.

### Error 2 — Pasaste una función como prop a un Client Component

Texto típico:

```
Functions cannot be passed directly to Client Components unless you explicitly
expose it by marking it with "use server".
```

> 🧠 **Cómo leerlo:** los datos que un Server Component pasa como props a un Client Component tienen que ser **serializables** (números, strings, arrays, objetos planos, fechas, null, etc). Las funciones no son serializables (no se pueden enviar por la red). Si necesitas que el cliente "llame al servidor", el patrón correcto es **Server Actions** (`"use server"`), que veremos más adelante.

### Error 3 — Pusiste `"use client"` debajo de un import

```
Error: 'use client' directive must precede other expressions.
```

> 🧠 **Cómo leerlo:** mueve `"use client";` a la línea 1 absoluta del archivo, antes de cualquier `import`.

### Error 4 — Marcaste como `async` un Client Component

```
Error: async/await is not yet supported in Client Components,
only Server Components.
```

> 🧠 **Cómo leerlo:** quita el `async` del componente. Si necesitas datos en cliente, usa `useEffect` + `fetch`, o `useSWR` / `react-query`. Lo ideal es mover esa lógica a un Server Component padre.

---

## Experimento práctico — quítale `"use client"` al contador

Esto te ayuda muchísimo a interiorizar la directiva. Hazlo ahora:

1. Abre [src/features/companies/components/CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx).
2. **Comenta** o **borra** la primera línea (`"use client";`).
3. Guarda y recarga `http://localhost:3000/companies/1`.

Vas a ver un error parecido a:

```
× You're importing a component that needs `useState`. This React hook only
  works in a client component. To fix, mark the file (or its parent) with
  the "use client" directive.
```

4. **Devuelve la directiva** y vuelve a guardar. Todo vuelve a la normalidad.

> 💡 **Lo que acabas de comprobar:** la directiva no es decorativa, es **funcional**. El compilador la usa para decidir qué entra al bundle del cliente.

---

## ¿Y `"use server"`? Solo para que sepas que existe

Vas a oír hablar de `"use server"`. **No es lo opuesto** de `"use client"` aunque lo parezca. `"use server"` se usa para marcar **funciones** (no componentes) que solo deben ejecutarse en el servidor y que son llamables desde el cliente —son las **Server Actions**.

> 🧠 **Resumen rápido para que no te confunda:**
> - `"use client"` arriba de un **archivo** → "esto es código de cliente".
> - `"use server"` arriba de un **archivo o función** → "esto es una acción de servidor que el cliente puede llamar".
>
> En esta sección 2 no necesitas `"use server"`. Lo verás cuando trabajemos formularios y mutaciones.

---

## Recapitulando

Lo que te tienes que llevar de este capítulo:

1. `"use client"` es una **directiva** que va en la primera línea, antes de cualquier `import`.
2. Marca el archivo (y todo lo que **importa** que sea componente) como **código de cliente**.
3. Define una **frontera (boundary)** — del lado de la frontera "cliente" puedes usar hooks, eventos, APIs del browser; del otro lado, no.
4. Los **datos** que cruzan la frontera (de Server a Client, vía props) tienen que ser **serializables** — funciones no pasan, fechas/strings/objetos sí.
5. Pon `"use client"` lo más **abajo posible** en el árbol — solo en los componentes que de verdad necesiten interactividad. Así reduces el bundle.

➡️ Sigue con [03-cuando-usar-cada-uno.md](03-cuando-usar-cada-uno.md).
