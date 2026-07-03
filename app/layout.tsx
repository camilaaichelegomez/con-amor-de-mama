import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { MessageCircle } from "lucide-react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Con Amor de Mamá Sur — Columpios ergonómicos para bebés",
  description:
    "Columpios ergonómicos artesanales para bebés, hechos con amor en el sur de Chile. Acompañamos a las mamás con productos seguros y contenido de crianza respetuosa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />

        {/* WhatsApp siempre a mano — sticker flotante */}
        <a
          href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp"
          className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-foreground bg-mint text-foreground shadow-sticker transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-sticker-hover"
        >
          <MessageCircle size={24} />
        </a>
      </body>
    </html>
  );
}
