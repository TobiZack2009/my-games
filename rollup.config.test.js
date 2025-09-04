import { readFileSync } from "fs";
import { resolve } from "path";

/**
 * Removes all text between two specified strings (inclusive of the delimiters) from a string.
 *
 * @param {string} originalString The string to modify.
 * @param {string} startString The starting delimiter.
 * @param {string} endString The ending delimiter.
 * @returns {string} The modified string with the text between the delimiters removed.
 */
function removeTextBetweenStrings(originalString, startString, endString) {
  const escapedStart = startString.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const escapedEnd = endString.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`${escapedStart}[\\s\\S]*?${escapedEnd}`, "g");
  return originalString.replace(regex, "");
}

function htmlGeneratorPlugin() {
  return {
    name: "html-generator",
    buildStart() {
      // Add index.html to watch list
      this.addWatchFile(resolve(__dirname, "index.html"));
      this.addWatchFile(resolve(__dirname, "src/style.css"));
      this.addWatchFile(resolve(__dirname, "src/app.js"));
    },
    generateBundle(options, bundle) {
      let html = readFileSync(resolve(__dirname, "index.html"), "utf-8");
      html = html.replace(
        "<!--STYLES-->",
        '<link rel="stylesheet" href="/src/style.css">'
      );
      html = html.replace(
        "<!--SCRIPTS-->",
        '<script type="module" src="/src/app.js"></script>'
      );
      html = removeTextBetweenStrings(html, "<!--DEBUG-->", "<!--/DEBUG-->");

      this.emitFile({
        type: "asset",
        fileName: "index.html",
        source: html,
      });
    },
  };
}

export default {
  input: "src/app.js", // A dummy input, as Rollup requires one
  output: {
    dir: ".tmp", // Output directory
    format: "es",
    entryFileNames: "dummy.js", // Name for the dummy JS output
  },
  plugins: [htmlGeneratorPlugin()],
};
