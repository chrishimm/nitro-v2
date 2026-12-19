import { describe, expect, it } from "vitest";
import { timing } from "../../src/rollup/plugins/timing";

function renderChunk(fileName: string, isEntry = true): string {
  const plugin = timing({ silent: true });
  const render = plugin.renderChunk as (
    code: string,
    chunk: { fileName: string; isEntry: boolean }
  ) => { code: string };
  return render.call({}, "const x = 1;", { fileName, isEntry }).code;
}

describe("timing: helper import", () => {
  it.each([
    ["index.mjs", 'import "./timing.js";'],
    ["nested/index.mjs", 'import "../timing.js";'],
    ["node_modules/vue/index.mjs", 'import "../../timing.js";'],
    ["a/b/c/index.mjs", 'import "../../../timing.js";'],
  ])("imports the root helper from %s", (fileName, expected) => {
    expect(renderChunk(fileName).startsWith(expected)).toBe(true);
  });

  it("does not add the import to non-entry chunks", () => {
    const code = renderChunk("chunks/shared.mjs", false);
    expect(code).not.toContain("timing.js");
  });

  it("emits timing.js at the output root", () => {
    const emitted: any[] = [];
    const plugin = timing({ silent: true });
    (plugin.generateBundle as any).call({
      emitFile(file: any) {
        emitted.push(file);
      },
    });
    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toMatchObject({ type: "asset", fileName: "timing.js" });
  });
});
