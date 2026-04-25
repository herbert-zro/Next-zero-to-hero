# 04 — Composición: Server importando Client

> **Objetivo:** dominar el patrón más útil del App Router. Saber cómo un Server Component renderiza un Client Component, qué reglas tiene ese cruce de frontera, y por qué la dirección **inversa** (Client importando Server) tiene una trampa importante.

---

## El patrón estrella de Next.js moderno

La idea que vas a usar el 80% del tiempo en una app Next.js bien arquitectada es esta:

```
🟢 Server Component (lee datos, arma layout, renderiza HTML)
   └── 🔵 Client Component (sólo la pieza interactiva, recibe props)
```

Concretamente en este proyecto:

```
🟢 CompaniesPage           (lista, server)
   └── ... <Link>...

🟢 CompanyPage [id]        (server, async, await getCompanyByIdUseCase)
   └── 🟢 CompanyDetail    (server, recibe props serializables)
       └── 🔵 CompanyCounter (client, "use client", useState, onClick)
```

Vamos a estudiar el cruce de frontera (la última flecha) en detalle, porque ahí es donde aparecen los matices que te van a perseguir si no los entiendes.

---

## El código real del cruce de frontera

Mira [src/features/companies/components/CompanyDetail.tsx](../../src/features/companies/components/CompanyDetail.tsx):

```tsx
import type { Company } from "../domain/company.entity";
import { CompanyCounter } from "./CompanyCounter";   // 👈 importa el Client

type CompanyDetailProps = {
  company: Company;
  serverMessage: string;
  serverRenderedAt: string;
};

export function CompanyDetail({
  company,
  serverMessage,
  serverRenderedAt,
}: CompanyDetailProps) {
  return (
    <main>
      {/* ...info de la empresa renderizada en server... */}
      <h1>{company.name}</h1>
      <p>{serverMessage}</p>
      <p>Renderizado en servidor: {serverRenderedAt}</p>

      <div className="mt-6">
        {/* 👇 Aquí cruzamos la frontera: Server → Client */}
        <CompanyCounter
          companyId={company.id}
          companyName={company.name}
          initialValue={5}
        />
      </div>
    </main>
  );
}
```

Y el lado Client al que estamos llamando — [CompanyCounter.tsx](../../src/features/companies/components/CompanyCounter.tsx):

```tsx
"use client";
import { useState } from "react";

type CompanyCounterProps = {
  companyId: number;       // 👈 string/number → serializable, OK
  companyName: string;
  initialValue?: number;
};

export function CompanyCounter({
  companyId,
  companyName,
  initialValue = 0,
}: CompanyCounterProps) {
  const [count, setCount] = useState(initialValue);
  // ... handlers y JSX
}
```

> 🧠 **Lo que estás viendo:** un Server Component (`CompanyDetail`) **importa** un Client Component (`CompanyCounter`) y le pasa props **serializables** (números, strings). El Client Component, ya hidratado en el navegador, mantiene su propio estado con `useState`. Cada uno hace lo suyo.

---

## ¿Qué pasa "en producción" cuando se renderiza `/companies/1`?

Te lo cuento paso a paso porque es la mejor forma de quitarle el misterio al patrón:

1. **Llega un request** a `/companies/1`.
2. Next.js ejecuta `CompanyPage` (server, async). Hace `await getCompanyByIdUseCase({ id: 1 })`. Ya tiene la `Company`.
3. Next.js ejecuta `CompanyDetail` (server). Recibe la `Company` por props, arma su HTML.
4. Cuando llega al `<CompanyCounter ... />`, Next.js detecta que **es un Client Component** y deja un **placeholder** con sus props serializadas.
5. El servidor envía al navegador:
   - El HTML del Server Component (ya renderizado, listo para pintarse).
   - Las props serializadas del Client Component.
   - Un script para cargar el bundle JS de `CompanyCounter`.
6. El navegador pinta el HTML inmediatamente (rápido, sin esperar JS).
7. El navegador descarga el bundle de `CompanyCounter`.
8. React **hidrata** ese trozo del árbol — `useState(5)` arranca con 5, los `onClick` se enganchan.
9. Ya el contador funciona: el usuario hace click, el estado cambia, React re-renderiza solo ese trozo del DOM.

> 💡 **Lo bonito de este flujo:** el HTML del wrapper (info de la empresa, mensaje del servidor, fecha) **nunca llega al navegador como JavaScript**. Solo viaja el bundle del contador. Bundle más pequeño, primer pintado más rápido.

---

## La regla N°1 del cruce: las props tienen que ser serializables

Cuando un Server Component pasa props a un Client Component, esas props tienen que poder convertirse a JSON (más algunos extras como `Date`, `Map`, `Set`, `BigInt`).

### ✅ Sí pasan

```tsx
<MyClient
  count={5}                        // number
  name="Hola"                      // string
  open={true}                      // boolean
  data={{ foo: "bar" }}            // objeto plano
  list={[1, 2, 3]}                 // array
  date={new Date()}                // Date (Next/React lo serializa)
  whenNull={null}                  // null
  child={<span>Hola</span>}        // ReactNode (caso especial, ver abajo)
/>
```

### ❌ No pasan

```tsx
<MyClient
  onClick={() => console.log("hi")}      // ❌ función
  formatter={new Intl.NumberFormat()}    // ❌ instancia de clase con métodos
  ref={someRef}                          // ❌ ref del padre
  symbol={Symbol("x")}                   // ❌ Symbol
/>
```

> ⚠️ **Trampa común:** "necesito que el cliente avise al servidor cuando pase X". El instinto natural es pasar una función como prop. Eso te tira un error claro: *"Functions cannot be passed directly to Client Components..."*. La solución es **Server Actions** (`"use server"`), no se resuelve por prop.

> 🧠 **Por qué hay esta restricción:** las props de un Client Component se serializan a JSON cuando viajan del server al cliente. Una función no se puede serializar (sería arbitrary code, ¡imagina la pesadilla de seguridad!). Por eso React lo prohíbe explícitamente.

---

## La regla N°2: Client Component **NO** puede importar Server Component

Esta es la asimetría que confunde a casi todo Junior. Lee con atención:

- ✅ Server Component → puede importar Client Component (lo que hace `CompanyDetail`).
- ❌ Client Component → **NO** puede importar y renderizar un Server Component directamente.

Si lo intentas:

```tsx
// ❌ Mal
"use client";
import { ServerThing } from "./ServerThing";   // ServerThing es un async server component

export function SomeClient() {
  return <ServerThing />;                       // ❌ esto rompe
}
```

**Por qué:** un Client Component vive en el navegador. Para "renderizar" un Server Component, hay que ejecutarlo en el servidor (es donde tiene acceso a DB, secrets, etc.). El cliente no puede invocar un `async` function que vive en el server "como si nada"; eso requeriría un round-trip al servidor que React no hace automáticamente.

---

## El patrón "children" — la salida elegante

Hay una excepción importantísima: si un Client Component recibe un `children` (o cualquier prop tipo `ReactNode`), **ese children puede ser cualquier cosa, incluido un Server Component**. Eso funciona porque el children **se renderiza en el padre Server** y solo se pasa el resultado (un ReactNode ya formado) al Client.

```tsx
// ✅ Patrón que SÍ funciona
"use client";

export function ClientWrapper({ children }: { children: React.ReactNode }) {
  // ... lógica con useState, useEffect, etc.
  return <div className="frame">{children}</div>;
}
```

```tsx
// 🟢 Server Component padre
import { ClientWrapper } from "./ClientWrapper";
import { ServerThing } from "./ServerThing";

export default function Page() {
  return (
    <ClientWrapper>
      <ServerThing />          {/* ✅ funciona porque se renderiza en el padre server */}
    </ClientWrapper>
  );
}
```

> 🧠 **Cómo lo lee mi cabeza de Senior:** "El Client Component **no necesita ejecutar** el Server Component, solo necesita **mostrarlo en un slot**. Como el padre Server ya lo renderizó antes de pasarlo, el Client recibe un ReactNode ya cocinado y solo lo coloca."

Este patrón te lo vas a encontrar mucho en sistemas reales: un wrapper interactivo (`<Tabs>`, `<Modal>`, `<Accordion>`) que es cliente, pero cuyos hijos son contenidos generados en server.

---

## Errores típicos del cruce de frontera

### Error A — Pasar una función como prop

```
× Functions cannot be passed directly to Client Components unless you
  explicitly expose it by marking it with "use server".
```

**Fix:** o bien la función pasa a ser una **Server Action** (`"use server"`), o bien se reescribe la lógica para que viva del lado cliente.

### Error B — Importar un componente async desde un Client Component

```
× You're importing a component that needs ServerStuff. It only works in a
  Server Component but one of its parents is marked with "use client"...
```

**Fix:** usa el **patrón children** descrito arriba. O mueve la frontera más arriba (haz que el Client sea más pequeño y más interno).

### Error C — Pasar como prop un objeto con métodos

```
× Only plain objects can be passed to Client Components from Server
  Components. Classes or null prototypes are not supported.
```

**Fix:** convierte el objeto a uno plano antes de pasarlo. Ejemplo: si tu repo te devuelve una instancia de clase, mapéala a un `Company` plano antes de cruzar la frontera.

---

## Por qué este patrón es tan poderoso

Pensémoslo desde la perspectiva del **rendimiento** y la **arquitectura**:

| Beneficio | Cómo se manifiesta en el proyecto |
|---|---|
| **Bundle pequeño** | El navegador solo descarga el JS de `CompanyCounter`, no de `CompanyDetail` ni de `CompanyPage`. |
| **Time-to-First-Paint rápido** | El HTML del Server Component llega ya pintado al navegador antes de hidratar. |
| **Datos sensibles no viajan** | `getCompanyByIdUseCase` y el repo (que mañana puede ser una DB) viven en server; el cliente solo recibe el `Company` ya filtrado. |
| **Aislamiento de responsabilidades** | El "qué se muestra" lo decide el Server. El "cómo reacciona el usuario" lo decide el Client. Separación natural. |

> 💡 **Tip de Senior:** cuando estés diseñando un componente nuevo, pregúntate: *"¿qué parte de esto cambia con el usuario? Solo eso debería ser Client. Lo demás, Server."* Esa pregunta te lleva al diseño correcto el 99% del tiempo.

---

## Recorrido completo del proyecto, ahora que sabes esto

Vuelve mentalmente al árbol del inicio:

```
🟢 CompanyPage [id]
   ↓ (await await await ... datos)
🟢 CompanyDetail
   ↓ (props serializables: company, serverMessage, serverRenderedAt)
🔵 CompanyCounter
   ↓ (useState, onClick, +1/-1/Reset)
```

Cada flecha es una decisión consciente:

- `CompanyPage` puede ser server porque solo necesita leer datos. Aprovecha `async/await` directo en el componente.
- `CompanyDetail` puede ser server porque solo arma layout estático. **Importa** y **compone** un Client Component, lo cual está permitido.
- `CompanyCounter` **tiene que ser** client porque tiene `useState` y `onClick`. Recibe sus props como números/strings, perfectamente serializables.

> 🧠 **Mensaje final:** este pequeño árbol con cuatro componentes contiene **toda la enseñanza** de la sección. Si lo entiendes a fondo, ya sabes hacer arquitectura Next.js moderna.

---

## Recapitulando toda la Sección 2

Lo que te llevas de los cuatro archivos:

1. **Server Components** son el default; corren en servidor; hacen `async/await`; nunca envían su JS al navegador.
2. **Client Components** se marcan con `"use client";` en la primera línea; tienen hooks, eventos del DOM, acceso al `window`.
3. La frontera **server → client** se atraviesa con **props serializables**.
4. La frontera **client → server** **no se cruza directamente**; o usas Server Actions, o usas el patrón **children** para componer.
5. **Marca cliente solo lo que de verdad lo necesite.** El resto, server. Bundle pequeño, app rápida, código limpio.

Has terminado la Sección 2. Si llegaste aquí leyendo y replicando los archivos del proyecto, ya tienes el modelo mental que llevará el resto de tu carrera con Next.js: **el default es servidor, el cliente es la excepción, y la composición es la herramienta**.

📚 [← Volver a la introducción de la sección](00-introduccion.md)
