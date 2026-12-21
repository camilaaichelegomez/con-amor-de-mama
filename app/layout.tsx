import type { Metadata } from "next";
import { PRODUCTO } from "@/lib/producto";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/nunito";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { CartProvider } from "@/lib/cart-context";
import MetaPixel from "@/components/MetaPixel";

export const metadata: Metadata = {
  title: "Con Amor de Mamá Sur — Columpios ergonómicos para bebés",
  description: PRODUCTO.nombre + ". Columpios artesanales y artículos de crianza.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <CartProvider>
          <MetaPixel />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloat />
        </CartProvider>
      </body>
    </html>
  );
}
