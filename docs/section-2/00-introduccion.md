# 00 — Introducción a la Sección 2: Server vs Client Components

> **Audiencia:** Junior Developer que ya completó la Sección 1 (App Router, `page.tsx`, `layout.tsx`, rutas dinámicas). Ahora vamos al concepto que más confunde a quien viene de React puro.
> **Estilo:** Explicación de Senior a Junior — sin saltarme pasos, con código real del proyecto al lado.

---

## ¿Por qué esta sección es la más importante de Next.js moderno?

Cuando programabas en React puro (Vite, Create React App, etc.), todos tus componentes corrían **en el navegador**. Sin excepción. Tú escribías un `useState`, un `onClick`, un `fetch()` dentro de `useEffect`, y todo se ejecutaba en el browser del usuario.

En el **App Router de Next.js 13+ esto cambia**. Ahora hay **dos mundos** en los que un componente puede vivir:

1. **Server Components** — corren en el servidor (Node.js). Generan HTML. Nunca llegan al navegador como JavaScript.
2. **Client Components** — corren en el navegador. Tienen estado, efectos, eventos. Lo que ya conocías de React.

Y aquí está el detalle que rompe la cabeza al inicio: **en App Router, todos los componentes son Server Components por defecto**. Eres tú quien decide explícitamente cuándo necesitas que un componente sea de cliente, y lo marcas con la directiva `"use client"`.

> 🧠 **Como Senior te lo digo claro:** dominar este capítulo NO es opcional. Si no entiendes la frontera entre servidor y cliente, vas a:
> - Tirar `useState` en un Server Component y obtener errores raros.
> - Hacer `fetch` desde un Client Component cuando podías hacerlo en el servidor (más rápido, sin JS al cliente).
> - Confundirte cuando un `console.log` aparezca en la **terminal** y no en la consola del navegador (¡o al revés!).

---

## ¿Qué cubre esta Sección 2?

El objetivo de esta sección es que termines entendiendo y **siendo capaz de explicar** cuatro cosas:

1. **La diferencia entre Server y Client Components** — qué corre dónde, qué se puede usar en cada uno, y qué pasa con el HTML resultante.
2. **La directiva `"use client"`** — qué significa exactamente esa línea mágica al inicio del archivo.
3. **Cuándo usar cada uno** — una regla práctica que vas a aplicar todos los días.
4. **Composición: Server importando Client** — el patrón más común y útil de toda la arquitectura.

Vas a encontrar un archivo Markdown por subtema:

- [01-diferencia-server-client-components.md](01-diferencia-server-client-components.md)
- [02-directiva-use-client.md](02-directiva-use-client.md)
- [03-cuando-usar-cada-uno.md](03-cuando-usar-cada-uno.md)
- [04-composicion-server-importando-client.md](04-composicion-server-importando-client.md)

---

## El estado del proyecto al terminar la Sección 2

Para que tengas la foto mental clara, estos son los archivos que vamos a estudiar en esta sección. **Todos existen ya en el repositorio** — esta documentación es sobre código real, no sobre teoría.

```
next-zero-to-hero/
└── src/
    ├── app/
    │   └── companies/
    │       ├── page.tsx                  # 🟢 Server Component (lista)
    │       └── [id]/
    │           └── page.tsx              # 🟢 Server Component (async, hace fetch)
    └── features/
        └── companies/
            └── components/
                ├── CompanyDetail.tsx     # 🟢 Server Component (importa Client)
                └── CompanyCounter.tsx    # 🔵 Client Component ("use client" + useState)
```

Lo que ya está montado en el proyecto:

| Archivo | Tipo | Qué hace |
|---|---|---|
| [src/app/companies/page.tsx](../../src/app/companies/page.tsx) | 🟢 Server | Lista de empresas con `<Link>` a cada detalle. |
| [src/app/companies/[id]/page.tsx](../../src/app/companies/[id]/page.tsx) | 🟢 Server | Recibe `params` async, busca la empresa, renderiza `<CompanyDetail>`. |
| [src/features/companies/components/CompanyDetail.tsx](../../src/features/companies/components/CompanyDetail.tsx) | 🟢 Server | Muestra info de la empresa **e importa** `<CompanyCounter>`. |
| [src/features/companies/components/CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx) | 🔵 Client | `useState` + botones interactivos (+1, -1, Reset). |

> 💡 **Tip de lectura:** ten estos cuatro archivos abiertos al lado mientras lees. Cada concepto que voy a explicar tiene un lugar concreto donde verlo en acción.

---

## El punto clave que tienes que llevarte de toda la sección

Si te quedas con una sola idea de toda la Sección 2, que sea esta:

> 🧠 **El default es servidor. El cliente es la excepción.**
>
> En App Router todo es Server Component salvo que tú escribas `"use client"`. Eso invierte la mentalidad de React puro y es lo que más cuesta interiorizar al inicio. Cuando dudes, **primero asume que un componente es de servidor** y solo pásalo a cliente cuando una regla concreta te obligue a hacerlo (interactividad, hooks, APIs del browser).

Las "reglas concretas" las vas a ver detalladas en [03-cuando-usar-cada-uno.md](03-cuando-usar-cada-uno.md). De momento, quédate con el principio.

---

## Convenciones que voy a usar (recordatorio rápido)

Igual que en la Sección 1:

- 🟢 **Server Component** — corre en servidor.
- 🔵 **Client Component** — corre en cliente (navegador).
- Bloques `tsx` con `// 👇` → mira esta línea con atención.
- `// ❌` y `// ✅` → cómo NO y cómo SÍ.
- 🧠 → nota mental de Senior.
- 💡 → tip práctico.
- ⚠️ → trampa común.

---

## Cómo leer esta sección

Mi recomendación, en este orden:

1. Lee **`00-introduccion.md`** (este archivo). ✅
2. Sigue con **`01-diferencia-server-client-components.md`** y al terminar abre los cuatro archivos del proyecto y trata de identificar a qué grupo pertenece cada uno. (Pista: solo uno tiene `"use client"`).
3. Lee **`02-directiva-use-client.md`** y experimenta: prueba a quitar la directiva de [CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx) y mira qué error sale.
4. Lee **`03-cuando-usar-cada-uno.md`** y aplícalo mentalmente a cada componente del proyecto. ¿Por qué `CompanyCounter` es client? ¿Por qué `CompanyDetail` no necesita serlo?
5. Cierra con **`04-composicion-server-importando-client.md`** que es donde todo encaja: un Server Component importa un Client Component, le pasa props desde el servidor, y cada uno hace lo suyo.

---

## Antes de empezar: dos verificaciones rápidas

Mientras lees, vas a querer probar cosas. Asegúrate de que:

1. El servidor de desarrollo está corriendo:

   ```bash
   npm run dev
   ```

2. Puedes navegar a estas tres URLs y todas funcionan:
   - `http://localhost:3000/companies`
   - `http://localhost:3000/companies/1`
   - `http://localhost:3000/companies/2`

Si todo carga bien, estás listo. Si no, vuelve a la Sección 1 y revisa el setup.

➡️ Sigue con [01-diferencia-server-client-components.md](01-diferencia-server-client-components.md).
