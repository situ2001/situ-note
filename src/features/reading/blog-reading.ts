function addHeadingLinks(headings: HTMLElement[]) {
  for (const heading of headings) {
    const link = document.createElement("a");
    link.className = "reading-heading-link";
    link.href = `#${encodeURIComponent(heading.id)}`;
    link.textContent = "#";
    link.setAttribute("aria-label", `Link to ${heading.textContent!.trim()}`);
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

  const tocLists = [...page.querySelectorAll<HTMLElement>("[data-toc-list]")];
  const readyFrames = new WeakMap<HTMLElement, number>();

  const syncIndicators = (slug: string | undefined) => {
    for (const list of tocLists) {
      const indicator = list.querySelector<HTMLElement>("[data-toc-indicator]");
      if (!indicator) continue;

      const activeLink = slug
        ? list.querySelector<HTMLAnchorElement>(`[data-toc-heading="${CSS.escape(slug)}"]`)
        : null;
      const height = activeLink?.offsetHeight ?? 0;

      if (!activeLink || height === 0) {
        const pendingFrame = readyFrames.get(indicator);
        if (pendingFrame !== undefined) {
          cancelAnimationFrame(pendingFrame);
          readyFrames.delete(indicator);
        }
        indicator.style.opacity = "0";
        indicator.removeAttribute("data-ready");
        continue;
      }

      indicator.style.transform = `translateY(${activeLink.offsetTop}px)`;
      indicator.style.height = `${height}px`;
      indicator.style.opacity = "1";

      if (!indicator.hasAttribute("data-ready") && !readyFrames.has(indicator)) {
        const readyFrame = requestAnimationFrame(() => {
          readyFrames.delete(indicator);
          if (!signal.aborted && indicator.style.opacity === "1") {
            indicator.setAttribute("data-ready", "");
          }
        });
        readyFrames.set(indicator, readyFrame);
      }
    }
  };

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
    syncIndicators(active?.id);
  };

  let frame: number | undefined;
  const scheduleUpdate = () => {
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      update();
    });
  };
  const observer = new IntersectionObserver(scheduleUpdate, {
    rootMargin: `-${readingLine}px 0px 0px`,
    threshold: [0, 1],
  });
  for (const heading of tocHeadings) observer.observe(heading);
  const resizeObserver = new ResizeObserver(() => syncIndicators(active?.id));
  for (const list of tocLists) resizeObserver.observe(list);
  document.addEventListener("scroll", scheduleUpdate, { passive: true, signal });
  signal.addEventListener("abort", () => {
    observer.disconnect();
    resizeObserver.disconnect();
    if (frame !== undefined) cancelAnimationFrame(frame);
    for (const list of tocLists) {
      const indicator = list.querySelector<HTMLElement>("[data-toc-indicator]");
      const pendingFrame = indicator ? readyFrames.get(indicator) : undefined;
      if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame);
    }
  }, { once: true });
  update();
}

function enableCopyButtons(article: HTMLElement, signal: AbortSignal) {
  for (const block of article.querySelectorAll(".reading-code-block")) {
    const code = block.querySelector("pre > code")!;
    const button = block.querySelector("button")!;
    const status = block.querySelector('[role="status"]')!;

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
    button.disabled = false;
  }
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
  enableCopyButtons(article, signal);
  observeContents(page, headings, signal);
});

document.addEventListener("astro:before-swap", () => {
  reading?.abort();
  reading = undefined;
});
