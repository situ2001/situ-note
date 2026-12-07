import { useImagePreviewer } from "@liquid-context/image-previewer";
import "@liquid-context/image-previewer/style.css";
import { useEffect, useEffectEvent } from "react";

export default function ArticleImageViewer({ articleId }: { articleId: string }) {
  const { open, preview } = useImagePreviewer();
  const openImage = useEffectEvent((images: NodeListOf<HTMLImageElement>, image: HTMLImageElement) => {
    open({ images, image, trigger: image });
  });

  useEffect(() => {
    const article = document.getElementById(articleId);
    if (!article) throw new Error(`Image viewer could not find article ${articleId}.`);

    const images = article.querySelectorAll<HTMLImageElement>("img:not(a img)");
    const listeners = new AbortController();
    const { signal } = listeners;

    for (const image of images) {
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", image.alt || "Preview image");
      image.tabIndex = 0;
      image.dataset.articleImagePreview = "";

      image.addEventListener("click", () => openImage(images, image), { signal });
      image.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openImage(images, image);
          }
        },
        { signal },
      );
    }

    return () => {
      listeners.abort();
      for (const image of images) {
        image.removeAttribute("role");
        image.removeAttribute("aria-label");
        image.removeAttribute("tabindex");
        delete image.dataset.articleImagePreview;
      }
    };
  }, [articleId]);

  return preview;
}
