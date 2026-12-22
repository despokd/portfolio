import { spawn } from "node:child_process";
import svelte from "rollup-plugin-svelte";
import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import json from "@rollup/plugin-json";
import terser from "@rollup/plugin-terser";
import livereload from "rollup-plugin-livereload";

const production = !process.env.ROLLUP_WATCH;

/**
 * Collects every imported .css file (Carbon's stylesheet and the CSS that
 * rollup-plugin-svelte emits per component) into a single bundle.css.
 * @param {{ output: string }} options
 * @returns {import("rollup").Plugin}
 */
function css({ output }) {
  const styles = new Map();

  return {
    name: "css",
    transform(code, id) {
      if (!id.endsWith(".css")) return null;
      // IBM Plex is self-hosted (public/global.css); drop Carbon's
      // CDN @font-face rules, which the CSP blocks anyway
      styles.set(id, code.replace(/@font-face\{[^}]*s81c\.com[^}]*\}/g, ""));
      return { code: "", map: { mappings: "" } };
    },
    generateBundle() {
      // global stylesheets (e.g. Carbon) first, then component styles,
      // each in module graph (import) order
      const isComponent = (id) =>
        this.getModuleInfo(id).importers.includes(
          id.replace(/\.css$/, ".svelte")
        );
      const ids = [...this.getModuleIds()].filter((id) => styles.has(id));
      const source = [
        ...ids.filter((id) => !isComponent(id)),
        ...ids.filter(isComponent),
      ]
        .map((id) => styles.get(id))
        .join("\n");
      this.emitFile({ type: "asset", fileName: output, source });
    },
  };
}

function serve() {
  let server;

  function toExit() {
    if (server) server.kill(0);
  }

  return {
    name: "serve",
    writeBundle() {
      if (server) return;
      server = spawn("npm", ["run", "start", "--", "--dev"], {
        stdio: ["ignore", "inherit", "inherit"],
        shell: true,
      });

      process.on("SIGTERM", toExit);
      process.on("exit", toExit);
    },
  };
}

export default {
  input: "src/main.js",
  output: {
    sourcemap: true,
    format: "iife",
    name: "app",
    file: "public/build/bundle.js",
  },
  plugins: [
    svelte({
      compilerOptions: {
        // enable run-time checks when not in production
        dev: !production,
      },
      emitCss: true,
      // Carbon still ships legacy-mode (Svelte 4 syntax) components
      onwarn(warning, handler) {
        if (warning.filename?.includes("node_modules")) return;
        handler(warning);
      },
    }),
    // component CSS and imported stylesheets go to a separate file
    css({ output: "bundle.css" }),
    json(),

    resolve({
      browser: true,
      exportConditions: ["svelte"],
      extensions: [".svelte", ".js", ".mjs", ".json"],
      dedupe: ["svelte"],
    }),
    commonjs(),

    // In dev mode, call `npm run start` once the bundle has been generated
    !production && serve(),

    // Watch the `public` directory and refresh the browser on changes
    !production && livereload("public"),

    // If we're building for production (npm run build), minify
    production && terser(),
  ],
  watch: {
    clearScreen: false,
  },
  onwarn(warning, handler) {
    // Svelte's runtime has harmless internal circular imports
    if (
      warning.code === "CIRCULAR_DEPENDENCY" &&
      warning.ids?.every((id) => id.includes("node_modules"))
    )
      return;
    handler(warning);
  },
};
