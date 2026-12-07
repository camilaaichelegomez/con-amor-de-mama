import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Evita que webpack intente bundlear el modelo ONNX — se descarga en runtime
  serverExternalPackages: ["@huggingface/transformers"],
  // onnxruntime-node carga su libonnxruntime.so.1 con dlopen() en vez de
  // require(), así que el trazador de archivos de Vercel no la detecta y
  // la deja afuera del paquete de la función serverless. Se fuerza a
  // incluirla manualmente para las rutas que usan embeddings locales.
  outputFileTracingIncludes: {
    "/api/agente": ["./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/**"],
  },
  // Aumenta el timeout del API route para la primera carga del modelo (~10s)
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
};

export default nextConfig;
