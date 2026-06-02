import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { nodePolyfills } from "vite-plugin-node-polyfills";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

export default defineConfig({
  base: basePath,
  define: {
    "process.env": JSON.stringify({
      NODE_ENV: process.env.NODE_ENV ?? "development",
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "",
      NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "",
    }),
    "process.browser": true,
    "__API_URL__": JSON.stringify(""),
  },
  plugins: [
    nodePolyfills({ globals: { Buffer: true, global: true, process: true } }),
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
      // Browser stubs for Node-only packages
      "mongoose": path.resolve(import.meta.dirname, "src/lib/stubs/mongoose-stub.js"),
      "stripe": path.resolve(import.meta.dirname, "src/lib/stubs/stripe-stub.js"),
      "nodemailer": path.resolve(import.meta.dirname, "src/lib/stubs/nodemailer-stub.js"),
      "bcryptjs": path.resolve(import.meta.dirname, "src/lib/stubs/bcryptjs-stub.js"),
      "cloudinary": path.resolve(import.meta.dirname, "src/lib/stubs/cloudinary-stub.js"),
      "jsonwebtoken": path.resolve(import.meta.dirname, "src/lib/stubs/jsonwebtoken-stub.js"),
      "dotenv": path.resolve(import.meta.dirname, "src/lib/stubs/dotenv-stub.js"),
      "next-auth/react": path.resolve(import.meta.dirname, "src/lib/stubs/next-auth-react-stub.js"),
      "next-auth/providers/credentials": path.resolve(import.meta.dirname, "src/lib/stubs/next-auth-stub.js"),
      "next-auth": path.resolve(import.meta.dirname, "src/lib/stubs/next-auth-stub.js"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
