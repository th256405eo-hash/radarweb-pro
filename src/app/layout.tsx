import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RadarWeb Pro — Prospecção Local de Empresas Sem Site",
  description:
    "Encontre empresas locais sem site próprio usando OpenStreetMap (Nominatim + Overpass API), aborde no WhatsApp e gere prompts prontos para criar sites profissionais.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} font-sans min-h-screen bg-slate-950 text-slate-100`}>
        {children}
      </body>
    </html>
  );
}
