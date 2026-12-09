import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Outlier",
  description: "Agentes de marketing de contenido con aprobación humana en cada paso.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full bg-zinc-50 text-zinc-900">
        <aside className="w-56 shrink-0 border-r border-zinc-200 bg-white p-5">
          <Link href="/" className="block text-lg font-bold tracking-tight">
            Outlier
          </Link>
          <nav className="mt-8 flex flex-col gap-1 text-sm">
            <Link className="rounded-md px-2 py-1.5 hover:bg-zinc-100" href="/">
              Inicio
            </Link>
            <Link className="rounded-md px-2 py-1.5 hover:bg-zinc-100" href="/clientes/nuevo">
              Nuevo cliente
            </Link>
            <Link className="rounded-md px-2 py-1.5 hover:bg-zinc-100" href="/agentes">
              Agentes
            </Link>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-8">{children}</main>
      </body>
    </html>
  );
}
