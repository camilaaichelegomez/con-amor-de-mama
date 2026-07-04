"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import Link from "next/link";
import { Send, BookOpen } from "lucide-react";
import { HeartBubble } from "@/components/decor";

interface Fuente {
  titulo: string;
  slug: string;
}
interface Estudio {
  titulo: string;
  url: string;
  anio: string;
  revista: string;
}
interface Message {
  role: "user" | "model";
  content: string;
  fuentes?: Fuente[];
  estudios?: Estudio[];
}

const CHIPS = [
  "¿Cómo logro que mi bebé duerma seguro?",
  "Mi bebé tiene cólicos, ¿qué hago?",
  "¿Desde qué edad sirve el columpio?",
  "Consejos para la lactancia los primeros días",
  "¿Qué es la crianza respetuosa?",
];

const WELCOME =
  "Hola, soy la asistente de Con Amor de Mamá Sur. Estoy aquí para acompañarte. Pregúntame lo que necesites sobre el sueño, la lactancia, la crianza o nuestros columpios.";

export default function AsistentePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messages.length === 0 && !loading) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const nuevos: Message[] = [...messages, { role: "user", content: question }];
    setMessages(nuevos);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const history = nuevos.slice(0, -1).map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      }));

      const res = await fetch("/api/agente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Error");

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content: data.answer,
          fuentes: data.fuentes,
          estudios: data.estudios,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content:
            "No pude responder esta vez. Inténtalo de nuevo en un momento, o escríbenos por WhatsApp.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-74px)] max-w-3xl flex-col px-4">
      <div className="flex items-center gap-3 border-b-2 border-line py-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-pink-light">
          <HeartBubble size={22} className="text-pink-dark" />
        </div>
        <div>
          <h1 className="font-display text-lg font-semibold leading-tight">
            Asistente de crianza
          </h1>
          <p className="text-xs font-bold text-muted">
            Entrenada con nuestros artículos de maternidad
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto py-6">
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-md rounded-tl-sm bg-sky-light px-4 py-3 text-[15px] font-semibold leading-relaxed">
            {WELCOME}
          </div>
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => send(c)}
                className="min-h-[44px] rounded-full border-2 border-line bg-surface px-4 py-2 text-sm font-bold text-foreground/80 transition-colors hover:border-pink hover:text-pink-dark"
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-md px-4 py-3 text-[15px] leading-relaxed ${
                m.role === "user"
                  ? "rounded-tr-sm bg-pink font-semibold text-white"
                  : "rounded-tl-sm bg-surface font-semibold text-foreground shadow-soft"
              }`}
            >
              {m.content}
              {m.fuentes && m.fuentes.length > 0 && (
                <div className="mt-3 border-t-2 border-line pt-2.5">
                  <p className="mb-1.5 flex items-center gap-1 text-xs font-extrabold text-muted">
                    <BookOpen size={13} /> Basado en:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(
                      new Map(m.fuentes.map((f) => [f.slug, f])).values()
                    ).map((f) => (
                      <Link
                        key={f.slug}
                        href={`/articulos/${f.slug}`}
                        className="rounded-full bg-sky-light px-3 py-1 text-xs font-bold text-foreground hover:bg-pink-light"
                      >
                        {f.titulo}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {m.estudios && m.estudios.length > 0 && (
                <div className="mt-3 border-t-2 border-line pt-2.5">
                  <p className="mb-1.5 text-xs font-extrabold text-muted">
                    Evidencia científica:
                  </p>
                  <ul className="space-y-1.5">
                    {m.estudios.slice(0, 4).map((e) => (
                      <li key={e.url}>
                        <a
                          href={e.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-sm bg-background px-3 py-1.5 text-xs font-semibold leading-snug text-foreground/80 ring-2 ring-line hover:ring-pink"
                        >
                          <span className="font-bold">{e.titulo}</span>
                          {e.anio && (
                            <span className="text-muted">
                              {" "}· {e.revista || "estudio"} ({e.anio})
                            </span>
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-md rounded-tl-sm bg-surface px-4 py-3.5 shadow-soft">
              <div className="flex gap-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-pink [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-pink [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-pink" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={onSubmit} className="border-t-2 border-line py-4">
        <div className="flex items-end gap-2 rounded-md border-2 border-line bg-surface p-2 focus-within:border-pink">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              autoResize();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Escribe tu pregunta con confianza…"
            className="max-h-[120px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] font-semibold outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-foreground bg-pink text-white shadow-sticker transition-opacity disabled:opacity-40"
            aria-label="Enviar pregunta"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] font-bold text-muted">
          La asistente acompaña con cariño, pero no reemplaza a tu pediatra o matrona.
        </p>
      </form>
    </div>
  );
}
