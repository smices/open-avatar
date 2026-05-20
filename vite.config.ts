import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    react(),
    vue(),
    dts({
      entryRoot: "src",
      insertTypesEntry: true,
      exclude: ["src/**/*.test.*", "src/demo/**"]
    })
  ],
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        react: "src/react.ts",
        vue: "src/vue.ts"
      },
      formats: ["es"]
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "vue"]
    }
  }
});
