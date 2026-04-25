# 01 — Crear el proyecto con `create-next-app`

> **Objetivo:** entender cómo se crea un proyecto Next.js desde cero, qué decisiones te pregunta el wizard y por qué cada una importa.

---

## ¿Qué es `create-next-app`?

`create-next-app` es la **CLI oficial** de Next.js para hacer el bootstrap de un proyecto. La mantienen los mismos autores del framework, así que cuando salga una versión nueva de Next.js, esta CLI ya genera el template adecuado.

Filosóficamente cumple el mismo rol que `create-react-app` cumplía en su época, o que `npm create vite@latest` cumple hoy: te ahorra horas de configurar Webpack/Babel/TypeScript/ESLint/etc. **a mano**.

Lo importante: **no instalas `create-next-app` globalmente**. Lo ejecutas directamente con `npx`, `pnpm dlx`, `bunx` o `yarn create`. Eso garantiza que siempre uses la última versión.

---

## El comando que se usó en este proyecto

Existen muchas formas de invocarlo. La forma más limpia y la que recomiendo es la **interactiva**:

```bash
npx create-next-app@latest
```

Y otra variante muy común, **no interactiva**, es pasarle todos los flags directamente — útil cuando ya sabes qué quieres y no quieres responder preguntas:

```bash
npx create-next-app@latest next-zero-to-hero \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-npm
```

Lo que hace cada flag (te lo desgloso porque cada uno es una decisión):

| Flag | Significado | Lo elegimos así porque... |
|---|---|---|
| `--typescript` | Genera el proyecto en TypeScript en vez de JavaScript. | Estamos aprendiendo en serio. TypeScript te avisa de errores antes de tiempo. |
| `--tailwind` | Configura Tailwind CSS automáticamente. | Para no perder tiempo escribiendo CSS desde cero en ejemplos. |
| `--eslint` | Añade ESLint con la configuración de Next.js. | Detecta errores comunes y obliga a buenas prácticas. |
| `--app` | Usa **App Router** (carpeta `app/`) en vez de Pages Router. | Es el sistema moderno y recomendado. |
| `--src-dir` | Pone `app/` dentro de una carpeta `src/`. | Mantiene la raíz del repo limpia, separa código de configuración. |
| `--import-alias "@/*"` | Crea el alias `@/...` para importar desde `src/`. | `import x from "@/lib/x"` es más limpio que `../../lib/x`. |
| `--use-npm` | Usa `npm` como gestor de paquetes. | Podrías usar `pnpm` o `bun` si prefieres. |

> 💡 **Tip de Senior:** si te molesta responder un wizard interactivo cada vez que creas proyectos nuevos, guárdate el comando largo en un snippet o alias. Es lo que hago yo.

---

## Lo que el wizard te pregunta (modo interactivo)

Si ejecutas el comando sin flags, vas a ver algo parecido a esto:

```
✔ What is your project named? … next-zero-to-hero
✔ Would you like to use TypeScript? … No / Yes
✔ Would you like to use ESLint? … No / Yes
✔ Would you like to use Tailwind CSS? … No / Yes
✔ Would you like your code inside a `src/` directory? … No / Yes
✔ Would you like to use App Router? (recommended) … No / Yes
✔ Would you like to use Turbopack? (recommended) … No / Yes
✔ Would you like to customize the import alias (`@/*` by default)? … No / Yes
```

> 🧠 **Nota mental:** en Next.js 16 el default de Turbopack para `next dev` es `ON`. Turbopack es el bundler escrito en Rust que reemplaza a Webpack. Tú no lo notas mientras programas — lo único que verás es que el servidor de desarrollo arranca más rápido y los hot-reloads son casi instantáneos.

---

## Anatomía del proyecto recién creado

Justo después de ejecutar el comando, te queda un árbol parecido a este. Te marco con `(*)` los archivos donde realmente vas a tocar día a día:

```
next-zero-to-hero/
├── .gitignore
├── eslint.config.mjs        # Config de ESLint
├── next.config.ts           # Config de Next.js (vacío al inicio)
├── next-env.d.ts            # Tipos de Next.js (NO se edita a mano)
├── package.json             # (*) Dependencias y scripts
├── postcss.config.mjs       # Config de PostCSS (Tailwind se conecta aquí)
├── tsconfig.json            # (*) Config de TypeScript (paths, etc.)
├── README.md
├── public/                  # Activos estáticos
│   ├── next.svg
│   └── vercel.svg
└── src/
    └── app/                 # (*) Aquí es donde vives
        ├── favicon.ico
        ├── globals.css      # Estilos globales
        ├── layout.tsx       # (*) Layout raíz
        └── page.tsx         # (*) Página /
```

### Los `scripts` del `package.json`

Echa un vistazo a [package.json](../../package.json):

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
}
```

| Script | Qué hace | Cuándo lo usas |
|---|---|---|
| `npm run dev` | Arranca el servidor de desarrollo en `http://localhost:3000` con hot-reload. | **El 95% del tiempo.** Mientras desarrollas. |
| `npm run build` | Genera el build de producción optimizado en `.next/`. | Antes de desplegar, o para verificar que no haya errores de tipos / rutas / build-time. |
| `npm run start` | Arranca el servidor de **producción** (necesita haber corrido `build` antes). | Para probar localmente que el build funciona. |
| `npm run lint` | Corre ESLint sobre el proyecto. | Antes de hacer commits, o en CI. |

> ⚠️ **Trampa común:** si haces `npm run start` sin haber hecho `npm run build` antes, Next.js te tira un error pidiéndote que primero hagas el build. No te asustes, es esperado.

---

## El primer arranque: `npm run dev`

Ejecuta:

```bash
npm run dev
```

Vas a ver algo como:

```
   ▲ Next.js 16.2.4
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Starting...
 ✓ Ready in 1.2s
```

Abres `http://localhost:3000` en el navegador y ya tienes la app corriendo.

> 💡 **Cómo lo lee mi cabeza de Senior:** `next dev` arranca dos cosas — un servidor Node que ejecuta tus Server Components y los renderiza en HTML, y un proceso de Turbopack que observa tus archivos para recompilar y enviar el cambio al navegador por websocket cuando guardas. Por eso el navegador refresca solo.

---

## ¿Qué te genera por defecto y qué hicimos diferente?

`create-next-app` te genera un `app/page.tsx` lleno de marketing de Vercel (un hero con logos, un grid, etc.). En este proyecto **eso ya está reemplazado** por una versión mucho más simple, porque el objetivo es aprender.

Mira [src/app/page.tsx](../../src/app/page.tsx):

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

Esto es lo que vas a estar leyendo y editando el resto de la sección. Si has trabajado con React puro, esto **se ve igual que un componente React normal**. La diferencia mágica es que Next.js, gracias a la convención del filesystem, sabe que este archivo corresponde a la ruta `/`. De eso va el siguiente capítulo.

---

## Recapitulando

Lo que te tienes que llevar de este capítulo:

1. **`create-next-app`** es la CLI oficial; la usas con `npx`, no la instalas global.
2. Te ahorra configurar Webpack/Babel/TS/ESLint/Tailwind a mano.
3. Las decisiones del wizard que tomamos en este proyecto: **TypeScript + Tailwind + ESLint + App Router + `src/` + alias `@/*`**.
4. Los scripts son: **`dev`** (desarrollar), **`build`** (preparar para producción), **`start`** (servir el build), **`lint`**.
5. Lo único especial al empezar es la carpeta `src/app/` con `layout.tsx` y `page.tsx`. Vamos a ello en el próximo archivo.

➡️ Sigue con [02-estructura-de-carpetas-app.md](02-estructura-de-carpetas-app.md).
