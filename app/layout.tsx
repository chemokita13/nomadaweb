import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nómada | Valladolid",
  description: "Desayunos - Cocktails - Batidos en Valladolid.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      {/* Añadimos font-sans para que Tailwind aplique la tipografía Geist */}
      <body className="min-h-screen flex flex-col font-sans">
        {children}
        <p className="bg-[#321c14] px-4 pb-5 pt-1 text-center text-xs text-[#fff1dc]/60">
          Web creada por José María Pahino ·{" "}
          <a href="mailto:hola@jmpahino.dev" className="hover:underline">
            hola@jmpahino.dev
          </a>
        </p>
      </body>
    </html>
  );
}
