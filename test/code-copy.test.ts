import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { expect, test } from "vitest";
import config from "../astro.config.mjs";

const processor = await createMarkdownProcessor(config.markdown.processor.options);
const markdown = "```js\nconst answer = 42;\n```\n\n## After the code";

test("blog markup reserves the Copy row before the following heading", async () => {
  const { code } = await processor.render(markdown, {
    fileURL: new URL("../src/content/blog/example.md", import.meta.url),
  });

  expect(code).toMatch(/<div class="reading-code-block">.*<button\b[^>]*\bdisabled\b[^>]*>Copy<\/button>.*<pre\b[^>]*class="astro-code/s);
  expect(code).toMatch(/<\/pre><\/div>\s*<h2 id="after-the-code">/);
});

test("other Markdown keeps its standard code block", async () => {
  const { code } = await processor.render(markdown, {
    fileURL: new URL("../src/content/insight/example.md", import.meta.url),
  });

  expect(code).toContain('<pre class="astro-code');
  expect(code).not.toContain("reading-code-block");
});
