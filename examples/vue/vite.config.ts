import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "open-avatar/vue": new URL("../../src/vue.ts", import.meta.url).pathname,
      "open-avatar": new URL("../../src/index.ts", import.meta.url).pathname
    }
  }
});
