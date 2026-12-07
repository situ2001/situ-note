function addHeadingLinks(headings: HTMLElement[]) {
  for (const heading of headings) {
    const link = document.createElement("a");
    link.className = "reading-heading-link";
    link.href = `#${encodeURIComponent(heading.id)}`;
    link.textContent = "#";
    link.setAttribute("aria-label", "Link to this section");
    heading.append(link);
  }
}

function observeContents(page: HTMLElement, headings: HTMLElement[], signal: AbortSignal) {
  const linksBySlug = new Map<string, HTMLAnchorElement[]>();
  for (const link of page.querySelectorAll<HTMLAnchorElement>("[data-toc-heading]")) {
    const slug = link.dataset.tocHeading!;
    const links = linksBySlug.get(slug) ?? [];
    links.push(link);
    linksBySlug.set(slug, links);
  }

  const tocHeadings = headings.filter((heading) => linksBySlug.has(heading.id));
  if (tocHeadings.length === 0) return;

  // Match fragment navigation's offset below the sticky site header.
  const readingLine = parseFloat(getComputedStyle(tocHeadings[0]).scrollMarginTop) + 1;
  let active: HTMLElement | undefined;

  const update = () => {
    const { scrollTop, clientHeight, scrollHeight } = document.documentElement;
    const atBottom = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1;
    const heading = atBottom
      ? tocHeadings.at(-1)
      : tocHeadings.findLast((item) => item.getBoundingClientRect().top <= readingLine);

    if (heading === active) return;
    if (active) {
      for (const link of linksBySlug.get(active.id)!) link.removeAttribute("aria-current");
    }
    if (heading) {
      for (const link of linksBySlug.get(heading.id)!) link.setAttribute("aria-current", "location");
    }
    active = heading;
  };

  const observer = new IntersectionObserver(update, {
    rootMargin: `-${readingLine}px 0px 0px`,
    threshold: [0, 1],
  });
  for (const heading of tocHeadings) observer.observe(heading);
  // A scroll jump can skip a heading without crossing an observer threshold.
  document.addEventListener("scrollend", update, { signal });
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  update();
}

function addCopyButtons(article: HTMLElement, signal: AbortSignal) {
  for (const code of article.querySelectorAll<HTMLElement>("pre > code")) {
    const pre = code.parentElement!;
    const wrapper = document.createElement("div");
    wrapper.className = "reading-code-block";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "reading-control";
    button.textContent = "Copy";

    const status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("role", "status");

    pre.before(wrapper);
    wrapper.append(button, status, pre);

    let resetFeedback: number;
    button.addEventListener("click", async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
        copied = true;
      } catch {
        // Clipboard access can be blocked by browser permissions.
      }
      if (signal.aborted) return;

      window.clearTimeout(resetFeedback);
      button.textContent = copied ? "Copied" : "Copy failed";
      status.textContent = copied ? "Code copied to clipboard" : "Could not copy code";
      resetFeedback = window.setTimeout(() => {
        button.textContent = "Copy";
        status.textContent = "";
      }, 1800);
    }, { signal });
    signal.addEventListener("abort", () => window.clearTimeout(resetFeedback), { once: true });
  }
}

function addImageZoom(page: HTMLElement, article: HTMLElement, signal: AbortSignal) {
  const dialog = page.querySelector<HTMLDialogElement>(".reading-image-preview")!;
  const preview = dialog.querySelector("img")!;

  for (const image of article.querySelectorAll<HTMLImageElement>("img:not(a img, button img)")) {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "reading-zoom-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    if (!image.alt) trigger.setAttribute("aria-label", "Zoom image");

    const visual = image.closest("picture") ?? image;
    visual.before(trigger);
    trigger.append(visual);

    trigger.addEventListener("click", () => {
      preview.src = image.currentSrc || image.src;
      preview.alt = image.alt;
      dialog.showModal();
    }, { signal });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target === preview) dialog.close();
  }, { signal });
  signal.addEventListener("abort", () => dialog.close(), { once: true });
}

let reading: AbortController | undefined;

document.addEventListener("astro:page-load", () => {
  const page = document.querySelector<HTMLElement>("[data-blog-reading]");
  if (!page) return;

  reading = new AbortController();
  const { signal } = reading;
  const article = page.querySelector<HTMLElement>("article.reading")!;
  const headings = [...article.querySelectorAll<HTMLElement>(
    ':is(h2, h3)[id]:not([id=""], [data-footnotes] *)',
  )];
  addHeadingLinks(headings);
  addCopyButtons(article, signal);
  addImageZoom(page, article, signal);
  observeContents(page, headings, signal);
});

document.addEventListener("astro:before-swap", () => {
  reading?.abort();
  reading = undefined;
});
