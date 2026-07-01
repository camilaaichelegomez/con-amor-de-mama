import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Evita que webpack intente bundlear el modelo ONNX — se descarga en runtime
  serverExternalPackages: ["@huggingface/transformers"],
  // Aumenta el timeout del API route para la primera carga del modelo (~10s)
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
};

export default nextConfig;
