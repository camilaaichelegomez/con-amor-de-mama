"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export default function CartButton({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const { totalItems } = useCart();

  return (
    <Link
      href="/carrito"
      onClick={onClick}
      aria-label={`Ver carrito${totalItems > 0 ? ` (${totalItems} productos)` : ""}`}
      className={`relative flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:text-pink-dark ${className}`}
    >
      <ShoppingBag size={24} />
      {totalItems > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-pink px-1 text-[11px] font-extrabold text-white">
          {totalItems}
        </span>
      )}
    </Link>
  );
}
