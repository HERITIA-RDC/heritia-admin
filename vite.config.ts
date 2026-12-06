import {
  defineConfig,
} from "vite";

import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": import.meta.dirname + "/src",
    },
  },

  build: {
    // Le tableau analytique charge plusieurs bibliothèques visuelles lourdes.
    // Les pages métier restent découpées par route grâce aux imports différés.
    chunkSizeWarningLimit: 550,
  },
});
