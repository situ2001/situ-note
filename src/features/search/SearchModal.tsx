import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type RefObject } from "react";
import { Search, Close, SearchLocate } from "@carbon/icons-react";
import clsx from "clsx";
import { Dialog } from "@base-ui/react/dialog";
import { loadPagefind, SearchSession } from "./searchSession";

interface SearchModalProps {
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export default function SearchModal({ onClose, triggerRef }: SearchModalProps) {
  const [session] = useState(() => new SearchSession(loadPagefind));
  const { query, results, visibleCount, isLoading, initError } = useSyncExternalStore(
    session.subscribe,
    session.getSnapshot,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLUListElement>(null);
  const keyboardHintId = useId();

  useEffect(() => {
    void session.initialize();
    return () => session.dispose();
  }, [session]);

  const displayedResults = results.slice(0, visibleCount);
  const hasMore = results.length > visibleCount;

  const handleResultKeys = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const links = resultsRef.current?.querySelectorAll("a");
    if (!links?.length) return;

    event.preventDefault();
    const current = Array.from(links).findIndex((link) => link === event.target);
    const next = event.key === "ArrowDown"
      ? links[current + 1]
      : links[current === -1 ? links.length - 1 : current - 1];
    if (next) {
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "nearest" });
    } else {
      inputRef.current?.focus();
    }
  };

  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm" />
      <Dialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center sm:pt-[15dvh]">
        <Dialog.Popup
          initialFocus={inputRef}
          finalFocus={triggerRef}
          className="flex h-dvh w-full min-h-0 flex-col overflow-hidden bg-panel text-content shadow-2xl sm:h-auto sm:max-h-[70dvh] sm:w-[32rem] sm:rounded-xl"
        >
          <Dialog.Title className="sr-only">Search articles</Dialog.Title>
          {/* Search input */}
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Search size={20} className="text-muted shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                aria-label="Search articles"
                aria-describedby={keyboardHintId}
                type="text"
                value={query}
                onChange={(event) => session.setQuery(event.target.value)}
                onKeyDown={handleResultKeys}
                placeholder="Search articles..."
                className="min-w-0 flex-1 bg-transparent text-base text-content placeholder:text-muted"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search query"
                  title="Clear search query"
                  className="grid size-8 shrink-0 place-items-center rounded-md text-muted hover:bg-surface hover:text-content transition-colors duration-feedback"
                  onClick={() => {
                    inputRef.current?.focus();
                    session.setQuery("");
                  }}
                >
                  <Close size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="border-l border-border pl-2">
              <Dialog.Close
                className="grid size-8 shrink-0 place-items-center rounded-md hover:bg-surface transition-colors duration-feedback"
                aria-label="Close search"
                title="Close search"
              >
                <Close size={20} aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          {/* Results area */}
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {initError && (
              <p role="alert" className="py-12 text-center text-sm text-secondary">
                Search is unavailable. Please try again later.
              </p>
            )}
            {/* Loading state */}
            {isLoading && (
              <div role="status" className="flex justify-center py-12">
                <span className="sr-only">Searching articles</span>
                <div
                  className={clsx(
                    "w-5 h-5 rounded-full border-2",
                    "border-border border-t-content",
                    "animate-spin",
                  )}
                />
              </div>
            )}

            {/* Empty state */}
            {!isLoading && !initError && query && results.length === 0 && (
              <div
                className={clsx(
                  "flex flex-col items-center justify-center",
                  "py-16 gap-4",
                  "text-muted",
                )}
              >
                <SearchLocate size={48} />
                <p className="text-sm">No results for "{query}"</p>
              </div>
            )}

            {/* Initial state (no query) */}
            {!isLoading && !initError && !query && (
              <div
                className={clsx(
                  "flex flex-col items-center justify-center",
                  "py-16 gap-3",
                  "text-muted",
                )}
              >
                <Search size={40} />
                <p className="text-sm">Type to search articles</p>
              </div>
            )}

            {/* Results */}
            {!isLoading && results.length > 0 && (
              <>
                <ul ref={resultsRef} className="space-y-0.5" onKeyDown={handleResultKeys}>
                  {displayedResults.map((result) => (
                    <li key={result.url}>
                      <a
                        href={result.url}
                        onClick={onClose}
                        className={clsx(
                          "flex flex-col gap-1",
                          "px-3 py-2.5 rounded-lg",
                          "hover:bg-surface focus:bg-surface focus-visible:outline-offset-[-2px]!",
                          "transition-colors duration-feedback",
                        )}
                      >
                        <span className="text-sm font-medium text-content">
                          {result.title}
                        </span>
                        {result.excerpt && (
                          <span
                            className="text-xs text-secondary line-clamp-2 [&_mark]:bg-highlight [&_mark]:text-content dark:[&_mark]:bg-content dark:[&_mark]:text-page"
                            dangerouslySetInnerHTML={{ __html: result.excerpt }}
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
                {hasMore && (
                  <div className="flex justify-center py-3">
                    <button
                      onClick={() => session.loadMore()}
                      className={clsx(
                        "px-4 py-1.5 rounded-md text-sm",
                        "bg-surface",
                        "hover:bg-surface-strong",
                        "text-secondary",
                        "transition-colors duration-feedback",
                      )}
                    >
                      Load more ({results.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div
            className={clsx(
              "flex flex-wrap items-center justify-between gap-x-3 gap-y-1",
              "px-4 py-2",
              "border-t border-border",
              "text-xs text-secondary",
            )}
          >
            <div className="flex flex-wrap gap-x-3 gap-y-1 [&_kbd]:rounded [&_kbd]:bg-surface [&_kbd]:px-1 [&_kbd]:py-0.5 [&_kbd]:font-mono [&_kbd]:text-[11px]">
              <span id={keyboardHintId}>
                <kbd>↑</kbd> <kbd>↓</kbd> to select, <kbd>Enter</kbd> to open
              </span>
              <span><kbd>Esc</kbd> to close</span>
            </div>
            <span role="status">
              {query && !isLoading && !initError && (
                <>Showing {displayedResults.length} of {results.length} results</>
              )}
            </span>
          </div>
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  );
}
