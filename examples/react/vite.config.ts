import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "open-avatar/react": new URL("../../src/react.ts", import.meta.url).pathname,
      "open-avatar": new URL("../../src/index.ts", import.meta.url).pathname
    }
  }
});
