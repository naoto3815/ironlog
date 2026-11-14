import * as esbuild from "esbuild";

// app.js はリポジトリ直下に出力する（GitHub Pages がルートを配信しているため）
await esbuild.build({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  minify: true,
  format: "iife",
  jsx: "automatic",
  charset: "utf8",
  outfile: "app.js",
  logLevel: "info",
});
