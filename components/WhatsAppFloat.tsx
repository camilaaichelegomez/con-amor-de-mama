"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export default function WhatsAppFloat() {
  const pathname = usePathname();
  // En el asistente taparía el botón de enviar
  if (pathname === "/asistente") return null;

  return (
    <a
      href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-foreground bg-mint text-foreground shadow-sticker transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-sticker-hover"
    >
      <MessageCircle size={24} />
    </a>
  );
}
