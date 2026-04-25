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

        {children}
      </body>
    </html>
  );
}
