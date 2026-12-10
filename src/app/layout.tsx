import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, Grenze_Gotisch } from "next/font/google";
import { NEGOCIO } from "@/config/negocio";
import "./globals.css";

/** Texto corrido. */
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

/** Encabezados, precios y etiquetas (como el "BARBERSHOP" del logo). */
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

/** Letra gótica, solo para títulos grandes (como el "Royalty" del logo). */
const grenze = Grenze_Gotisch({
  variable: "--font-grenze",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${NEGOCIO.nombre} · Barbería en Cancún`,
    template: `%s · ${NEGOCIO.nombre}`,
  },
  description: NEGOCIO.descripcion,
  icons: { icon: "/icono.png", apple: "/icono.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b0908",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-MX"
      className={`${barlow.variable} ${barlowCondensed.variable} ${grenze.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
