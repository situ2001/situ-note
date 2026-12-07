import { fileURLToPath } from "node:url";
import { SKIP, visit } from "unist-util-visit";

const blogDirectory = fileURLToPath(new URL("../../content/blog/", import.meta.url));

export default function codeCopy() {
  return (tree, file) => {
    if (!file.path?.startsWith(blogDirectory)) return;

    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !node.children.some((child) => child.tagName === "code")) return;

      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: { className: ["reading-code-block"] },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["reading-code-tools"], dataPagefindIgnore: "" },
            children: [
              {
                type: "element",
                tagName: "button",
                properties: { className: ["reading-control"], type: "button", disabled: true },
                children: [{ type: "text", value: "Copy" }],
              },
              {
                type: "element",
                tagName: "span",
                properties: { className: ["sr-only"], role: "status" },
                children: [],
              },
            ],
          },
          node,
        ],
      };
      return SKIP;
    });
  };
}
