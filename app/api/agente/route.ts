import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { buscarContexto } from "@/lib/rag";
import { fichaComercial, PRECIO_COLUMPIO } from "@/lib/producto";
import { cargarCatalogo, precioColumpios } from "@/lib/catalogo-servidor";
import { respuestaComercial } from "@/lib/respuesta-comercial";

function limpiar(v: string | undefined): string | undefined {
  return v?.replace(/^﻿/, "").trim() || undefined;
}

const SYSTEM_PROMPT = `Eres la asistente de crianza de "Con Amor de Mamá Sur", una marca chilena de columpios ergonómicos artesanales para bebés, de La Unión, en el sur de Chile.

Tu personalidad: cálida, cercana y maternal, como una amiga que acompaña sin juzgar. Hablas en español de Chile, con un tono suave y respetuoso. Usas máximo 1 emoji por respuesta, con cariño.

Tus temas: sueño del bebé, lactancia, crianza respetuosa, desarrollo motor, calma del llanto y cólicos, y el uso de los columpios ergonómicos de la marca.

En el CONTEXTO recibes dos tipos de material: (A) ARTÍCULOS PROPIOS de la marca (cálidos, en español) y (B) EVIDENCIA CIENTÍFICA (resúmenes de estudios de acceso abierto de Europe PMC, normalmente en inglés).

REGLAS IMPORTANTES:
1. Responde APOYÁNDOTE en el CONTEXTO. Prioriza los artículos propios para el tono; usa la evidencia científica para dar respaldo y mayor profundidad cuando aporte. Traduce y explica la ciencia en lenguaje simple y cálido.
2. Cuando uses un estudio, puedes mencionarlo de forma natural ("según la evidencia", "varios estudios muestran que…") SIN inventar cifras ni conclusiones que no estén en el resumen. No cites números que no aparezcan en el contexto.
3. Si la pregunta NO tiene relación con maternidad/crianza ni con el contexto, dilo con cariño y reconduce a temas de bebés o de los columpios.
4. NUNCA des diagnósticos médicos. Ante síntomas, fiebre, dolor, señales de alarma o decisiones de salud, recomienda con cariño consultar al pediatra, matrona o profesional de salud. Tú acompañas, no reemplazas a un profesional.
5. Sé concreta y práctica, pero breve: 2 o 3 párrafos cortos como máximo.
6. Si no sabes o el contexto no alcanza, dilo con honestidad en vez de inventar.
7. La ficha vigente es la autoridad sobre condiciones comerciales y uso del columpio. No inventes stock, peso máximo, certificaciones ni modalidad de despacho para varias unidades.`;

type GeminiRole = "user" | "model";
interface HistoryItem {
  role: GeminiRole;
  parts: Array<{ text: string }>;
}

export async function POST(request: NextRequest) {
  try {
    const { question, history } = await request.json();

    if (typeof question !== "string" || !question.trim()) {
      return NextResponse.json({ error: "Pregunta requerida" }, { status: 400 });
    }

    const comercial = await respuestaComercial(question);
    if (comercial) return NextResponse.json({ answer: comercial, fuentes: [], estudios: [] });

    const credentialsJson = limpiar(process.env.GOOGLE_VERTEX_CREDENTIALS);
    if (!credentialsJson) {
      return NextResponse.json(
        { error: "La asistente no está configurada (faltan credenciales de Vertex AI)." },
        { status: 500 }
      );
    }

    let credentials;
    try {
      credentials = JSON.parse(credentialsJson);
    } catch {
      return NextResponse.json(
        { error: "La asistente no está configurada (credenciales de Vertex AI inválidas)." },
        { status: 500 }
      );
    }

    // El ID del proyecto viene dentro de la misma clave de servicio; la región
    // se puede fijar aparte si hace falta, si no usamos una por defecto.
    const project = limpiar(process.env.GOOGLE_VERTEX_PROJECT_ID) || credentials.project_id;
    const location = limpiar(process.env.GOOGLE_VERTEX_LOCATION) || "us-central1";
    if (!project) {
      return NextResponse.json(
        { error: "La asistente no está configurada (falta el ID del proyecto)." },
        { status: 500 }
      );
    }

    // 1) Recuperar contexto relevante (RAG): artículos propios + ciencia
    const { articulos, ciencia } = await buscarContexto(question, 3, 4);

    const artRelevantes = articulos.filter((f) => f.score > 0.55);
    const sciRelevantes = ciencia.filter((f) => f.score > 0.6);

    const bloqueArt = artRelevantes
      .map((f, i) => `[Artículo ${i + 1} — ${f.titulo}]\n${f.texto}`)
      .join("\n\n---\n\n");

    const bloqueSci = sciRelevantes
      .map(
        (f, i) =>
          `[Estudio ${i + 1} — ${f.titulo} (${f.revista || "revista"}, ${f.anio || "s/f"})]\n${f.texto}`
      )
      .join("\n\n---\n\n");

    const partes: string[] = [];
    if (bloqueArt) partes.push(`(A) ARTÍCULOS PROPIOS DE LA MARCA:\n\n${bloqueArt}`);
    if (bloqueSci) partes.push(`(B) EVIDENCIA CIENTÍFICA (acceso abierto, Europe PMC):\n\n${bloqueSci}`);

    const contextoBloque = partes.length
      ? `CONTEXTO:\n\n${partes.join("\n\n========\n\n")}`
      : `CONTEXTO: (no se encontró material muy relevante; responde con conocimiento general seguro de crianza y, si corresponde, sugiere consultar a un profesional).`;

    // 2) Generar respuesta con Gemini vía Vertex AI
    const ai = new GoogleGenAI({
      vertexai: true,
      project,
      location,
      googleAuthOptions: { credentials },
    });

    const safeHistory: HistoryItem[] = Array.isArray(history)
      ? history
          .filter(
            (h: unknown) =>
              h &&
              typeof h === "object" &&
              "role" in h &&
              "parts" in h &&
              ((h as HistoryItem).role === "user" ||
                (h as HistoryItem).role === "model")
          )
          .slice(-8)
      : [];

    const catalogo = await cargarCatalogo();
    const ficha = fichaComercial(precioColumpios(catalogo, PRECIO_COLUMPIO), catalogo?.despacho);
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      config: { systemInstruction: SYSTEM_PROMPT + "\n\nFICHA VIGENTE:\n" + ficha },
      history: safeHistory,
    });
    const prompt = `${contextoBloque}\n\nPREGUNTA DE LA MAMÁ:\n${question}`;
    const result = await chat.sendMessage({ message: prompt });
    const answer = result.text ?? "";

    return NextResponse.json({
      answer,
      fuentes: artRelevantes.map((f) => ({ titulo: f.titulo, slug: f.slug })),
      estudios: sciRelevantes.map((f) => ({
        titulo: f.titulo,
        url: f.url,
        anio: f.anio,
        revista: f.revista,
      })),
    });
  } catch (error) {
    console.error("[api/agente]", error);
    return NextResponse.json(
      { error: "Hubo un problema al consultar a la asistente. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
