import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { AREAS } from "@/core/types";
import { AREA_ESTILO, Logo } from "./ui";
import { Nav } from "./nav";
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
      <body className="flex min-h-full font-sans text-texto">
        <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-borde bg-panel/70 p-5 backdrop-blur">
          <Link href="/">
            <Logo />
          </Link>
          <Nav />
          <div className="mt-auto rounded-2xl border border-borde bg-fondo/60 p-4">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-tenue">El ciclo</div>
            <ul className="space-y-2 text-xs text-suave">
              {AREAS.map((a) => {
                const E = AREA_ESTILO[a.id];
                const I = E.icono;
                return (
                  <li key={a.id} className="flex items-center gap-2">
                    <span className={`grid size-6 place-items-center rounded-lg ${E.fondo}`}>
                      <I className={`size-3.5 ${E.texto}`} />
                    </span>
                    {a.nombre}
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-10 py-10">{children}</main>
      </body>
    </html>
  );
}
