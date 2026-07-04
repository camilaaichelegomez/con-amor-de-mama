import { Sparkle, Cloud, Daisy, HeartBubble, Moon, Swing } from "@/components/decor";

/**
 * Dibujo por categoria de articulo — generado con el vocabulario grafico propio
 * (sin fotos, sin costo, sin llamadas externas). Cualquier articulo nuevo que
 * reutilice una de estas categorias recibe su ilustracion automaticamente.
 */
const ESCENAS: Record<string, { bg: string; render: () => React.ReactNode }> = {
  Sueño: {
    bg: "bg-sky-light",
    render: () => (
      <>
        <Cloud width={110} className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-white/80" />
        <Moon size={54} className="relative text-butter" />
        <Sparkle size={14} className="absolute right-[22%] top-[24%] text-pink" />
        <Sparkle size={10} className="absolute left-[20%] top-[34%] text-pink-dark" />
      </>
    ),
  },
  Calma: {
    bg: "bg-pink-light",
    render: () => (
      <>
        <HeartBubble size={64} className="relative text-pink-dark" />
        <Sparkle size={16} className="absolute left-[24%] top-[26%] text-butter" />
        <Sparkle size={12} className="absolute right-[22%] bottom-[28%] text-sky" />
      </>
    ),
  },
  Lactancia: {
    bg: "bg-sky-light",
    render: () => (
      <>
        <HeartBubble size={70} className="relative text-sky" />
        <HeartBubble size={30} className="absolute left-[30%] top-[30%] text-pink-dark" />
        <Sparkle size={12} className="absolute right-[24%] top-[26%] text-butter" />
      </>
    ),
  },
  Crianza: {
    bg: "bg-mint",
    render: () => (
      <>
        <Daisy size={72} className="relative text-pink-light" />
        <HeartBubble size={24} className="absolute bottom-[26%] right-[26%] text-pink-dark" />
        <Sparkle size={12} className="absolute left-[22%] top-[24%] text-butter" />
      </>
    ),
  },
  Desarrollo: {
    bg: "bg-butter",
    render: () => (
      <>
        <Sparkle size={64} className="relative text-pink-dark" />
        <Daisy size={26} className="absolute bottom-[24%] left-[26%] text-sky-light" />
        <Sparkle size={12} className="absolute right-[22%] top-[26%] text-sky" />
      </>
    ),
  },
  Producto: {
    bg: "bg-pink-light",
    render: () => (
      <>
        <Swing width={64} className="relative text-pink-dark" />
        <Sparkle size={14} className="absolute left-[20%] top-[22%] text-butter" />
        <Sparkle size={10} className="absolute right-[18%] top-[30%] text-sky" />
      </>
    ),
  },
};

const DEFAULT = {
  bg: "bg-sky-light",
  render: () => (
    <>
      <HeartBubble size={54} className="relative text-pink-dark" />
      <Sparkle size={14} className="absolute left-[22%] top-[24%] text-butter" />
      <Daisy size={22} className="absolute bottom-[22%] right-[24%] text-mint" />
    </>
  ),
};

export default function IlustracionArticulo({
  categoria,
  className = "",
}: {
  categoria: string;
  className?: string;
}) {
  const escena = ESCENAS[categoria] ?? DEFAULT;
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${escena.bg} ${className}`}
      role="img"
      aria-label={`Ilustración de la categoría ${categoria}`}
    >
      {escena.render()}
    </div>
  );
}
