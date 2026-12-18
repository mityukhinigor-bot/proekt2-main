import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  build: { outDir: 'build-web', assetsDir: 'static' },
  server: {
    host: "localhost",
    port: 5175,
    fs: { deny: [".env", ".env.*", "*.{crt,pem,zip}", "**/.git/**"] },
  }
});
