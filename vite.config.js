import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

// Três páginas: site (/), agendamento (/agendar/) e painel da Taiza (/painel/).
// Cada uma vira um index.html próprio no build, então funciona em qualquer hospedagem estática.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 4600 },
  build: {
    rollupOptions: {
      input: {
        site: resolve(import.meta.dirname, "index.html"),
        agendar: resolve(import.meta.dirname, "agendar/index.html"),
        painel: resolve(import.meta.dirname, "painel/index.html"),
      },
    },
  },
});
