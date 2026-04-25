# 00 — Introducción a la Sección 1: Fundamentos y App Router

> **Audiencia:** Junior Developer que ya conoce React básico (componentes, props, JSX) y quiere entrar al mundo de Next.js.
> **Estilo:** Explicación de Senior a Junior — sin saltarme pasos, sin asumir cosas que no he dicho antes.

---

## ¿Qué es Next.js y por qué lo usamos?

Next.js es un **framework construido sobre React**. Piensa en React como el motor (te da componentes, estado, renderizado), y en Next.js como el coche completo: te trae rutas, renderizado en servidor (SSR), generación estática (SSG), optimización de imágenes, manejo de fonts, API routes, middleware, etc.

Cuando trabajas solo con React (por ejemplo con Vite + React Router), tú tienes que decidir y configurar:

- Cómo armar las rutas
- Cómo hacer SSR si lo necesitas
- Cómo hacer code-splitting
- Cómo manejar metadatos / SEO
- Cómo separar código de cliente y servidor

Next.js toma esas decisiones por ti con **convenciones**. Eso es lo más importante que tienes que entender de este framework: **el filesystem es la configuración**. Es decir, la forma en que organizas tus carpetas y archivos *es* la configuración del enrutado.

---

## ¿Qué es el "App Router"?

Históricamente, Next.js tenía un sistema de rutas basado en la carpeta `pages/`. A eso se le llamó retroactivamente el **Pages Router**.

A partir de Next.js 13 se introdujo un nuevo sistema basado en la carpeta `app/`, llamado **App Router**. Este es el que vamos a usar y es el que Vercel (la empresa detrás de Next.js) recomienda para proyectos nuevos.

Diferencias clave (y por qué nos importa como Juniors):

| Aspecto | Pages Router (legacy) | App Router (moderno) |
|---|---|---|
| Carpeta raíz | `pages/` | `app/` |
| Componentes por defecto | Client Components | **Server Components** |
| Layouts compartidos | `_app.tsx` global, manual | `layout.tsx` por carpeta, anidados |
| Data fetching | `getServerSideProps`, `getStaticProps` | `async` directamente en el componente |
| Loading / Error UI | Manual | Archivos especiales `loading.tsx`, `error.tsx` |

> 💡 **Como Senior te lo digo claro:** si encuentras tutoriales viejos que hablan de `getServerSideProps` o `_app.tsx`, ya están desfasados para proyectos nuevos. No están "mal", pero no es lo que vamos a aprender aquí.

---

## ¿Qué cubre esta Sección 1?

El objetivo de esta sección es que termines entendiendo y **siendo capaz de explicar** cuatro cosas:

1. **Cómo crear un proyecto Next.js desde cero** con `create-next-app` y por qué cada flag importa.
2. **Qué hay dentro de `/app`** y cómo Next.js interpreta cada carpeta y archivo.
3. **Para qué sirven los archivos especiales `page.tsx` y `layout.tsx`** y cómo se relacionan entre ellos.
4. **Cómo crear rutas anidadas y rutas dinámicas** del estilo `/companies/[id]`.

Vas a encontrar un archivo Markdown por subtema:

- [01-crear-proyecto-con-create-next-app.md](01-crear-proyecto-con-create-next-app.md)
- [02-estructura-de-carpetas-app.md](02-estructura-de-carpetas-app.md)
- [03-archivos-especiales-page-y-layout.md](03-archivos-especiales-page-y-layout.md)
- [04-rutas-anidadas-y-dinamicas.md](04-rutas-anidadas-y-dinamicas.md)

---

## El estado del proyecto al terminar la Sección 1

Para que tengas una foto mental clara, este es el árbol del proyecto al terminar esta sección. Todos los archivos que aparecen aquí están **realmente en este repositorio** y los vamos a estudiar uno por uno:

```
next-zero-to-hero/
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Layout raíz (envuelve toda la app)
│   │   ├── page.tsx                  # Ruta /
│   │   ├── globals.css               # Estilos globales (Tailwind v4)
│   │   ├── about/
│   │   │   └── page.tsx              # Ruta /about
│   │   ├── contact/
│   │   │   └── page.tsx              # Ruta /contact (placeholder)
│   │   └── companies/
│   │       ├── page.tsx              # Ruta /companies (lista)
│   │       └── [id]/
│   │           └── page.tsx          # Ruta dinámica /companies/:id
│   ├── features/
│   │   └── companies/
│   │       ├── domain/company.entity.ts
│   │       ├── infrastructure/company.mock-repository.ts
│   │       ├── application/get-company-by-id.use-case.ts
│   │       └── components/CompanyDetail.tsx
│   └── lib/
│       └── routing/parse-positive-int-param.ts
├── public/                           # Activos estáticos (svg, imágenes)
├── next.config.ts
├── tsconfig.json
└── package.json
```

> 🧠 **Observación importante:** ya hay una arquitectura por *features* dentro de `src/features/`. Eso **NO es parte del App Router** — es una decisión de organización del proyecto que adoptamos para no mezclar lógica de negocio con código de UI/rutas. Lo iremos comentando cuando aparezca, pero no es obligatorio en Next.js.

---

## Convenciones que vas a leer en toda la documentación

Para que la lectura no se te haga pesada, dejo aquí las convenciones de notación que voy a usar en todos los archivos:

- **Bloques `bash`** → comandos que tú (Junior) ejecutas en la terminal.
- **Bloques `tsx` / `ts`** → fragmentos del código real del proyecto. Si tiene comentarios `// 👇` es que ahí hay algo que quiero que mires.
- **Bloques con `// ❌` y `// ✅`** → contraste entre cómo NO hacerlo y cómo SÍ hacerlo.
- **Cita `>`** con emoji 🧠 → "Nota mental de Senior". Léelas con calma, normalmente son las que te ahorran 4 horas de debugging dentro de seis meses.
- **Cita `>`** con emoji 💡 → tip práctico, atajo o recordatorio.
- **Cita `>`** con emoji ⚠️ → cuidado con esto, es trampa común.

---

## Versiones que estoy usando en este proyecto

Esto es importante porque Next.js cambia rápido y hay diferencias entre versiones. Lo que vas a leer asume:

| Paquete | Versión |
|---|---|
| `next` | 16.2.4 |
| `react` | 19.2.4 |
| `react-dom` | 19.2.4 |
| `typescript` | ^5 |
| `tailwindcss` | ^4 |

Puedes verificarlo en cualquier momento abriendo [package.json](../../package.json).

> ⚠️ **Atento:** en Next.js 15+ los `params` de las rutas dinámicas son `Promise`. En Next.js 14 y anteriores eran objetos síncronos. Verás este detalle en el archivo 04 — es de esos cambios que rompen tutoriales viejos.

---

## Cómo leer esta sección

Mi recomendación, en este orden:

1. Lee `00-introduccion.md` (este archivo). ✅
2. Sigue con `01-crear-proyecto-con-create-next-app.md`. **Replica los comandos** aunque ya tengas el proyecto creado, para que entiendas cada flag.
3. Lee `02-estructura-de-carpetas-app.md` con la carpeta `src/app/` abierta al lado.
4. Lee `03-archivos-especiales-page-y-layout.md` y al terminar abre [src/app/layout.tsx](../../src/app/layout.tsx) y [src/app/page.tsx](../../src/app/page.tsx) para verificar que entiendes cada línea.
5. Cierra con `04-rutas-anidadas-y-dinamicas.md` y al terminar deberías poder navegar a `/companies/1`, `/companies/2`, `/companies/999` y entender qué pasa en cada caso.

¿Listo? Vamos al primer archivo.
