import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.js"),
      name: "GuinetikLogger",
      formats: ["es", "cjs"],
    },
    target: "es2022",
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    minify: "esbuild",
    rollupOptions: {
      output: [
        {
          format: "es",
          entryFileNames: "index.mjs",
          preserveModules: false,
          exports: "named",
        },
        {
          format: "cjs",
          entryFileNames: "index.cjs",
          preserveModules: false,
          exports: "named",
        },
      ],
    },
    copyPublicDir: false,
  },
  publicDir: false,
});
