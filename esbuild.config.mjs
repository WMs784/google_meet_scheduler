import esbuild from "esbuild";
import { copyFileSync } from "fs";

esbuild
  .build({
    entryPoints: ["src/content-script.ts", "src/background.ts", "src/popup.ts"],
    outdir: "dist",
    bundle: true,
    format: "iife",
    target: ["chrome100"],
    sourcemap: true,
  })
  .then(() => {
    copyFileSync("src/popup.html", "popup.html");
    console.log("build success");
  })
  .catch(() => process.exit(1));
