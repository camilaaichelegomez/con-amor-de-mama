"use client";

import { useState } from "react";
import Image from "next/image";

const fotos = [
  ["802", "Columpio artesanal de Con Amor de Mamá Sur"],
  ["840", "Bebé sentado en el columpio"],
  ["897", "Columpio colgado visto de frente"],
  ["696", "Bebé meciéndose en el columpio"],
];

export default function GaleriaColumpio() {
  const [activa, seleccionar] = useState(0);
  const ruta = (id: string) => "/fotos/IMG_20240724_102350_" + id + ".jpg";

  return (
    <div>
      <div className="sticker-card overflow-hidden p-2">
        <Image
          unoptimized
          width={720}
          height={720}
          src={ruta(fotos[activa][0])}
          alt={fotos[activa][1]}
          className="aspect-square w-full rounded-xl object-contain"
        />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {fotos.map(([id, alt], i) => (
          <button
            key={id}
            type="button"
            aria-label={"Ver foto " + (i + 1) + ", " + alt}
            aria-pressed={activa === i}
            onClick={() => seleccionar(i)}
            className="cursor-pointer rounded-md aria-pressed:ring-2 aria-pressed:ring-pink aria-pressed:ring-offset-2"
          >
            <Image
              unoptimized
              width={135}
              height={135}
              src={ruta(id)}
              alt=""
              className="aspect-square w-full rounded-md object-contain"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
