import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// `npm run build` → dist/index.html: one self-contained file (JS + CSS inlined),
// opens by double-click with no server or internet.
export default defineConfig({ base: "./", plugins: [react(), viteSingleFile()], server: { port: 5199 } });
