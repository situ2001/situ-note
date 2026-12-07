import { useEffect, useState } from "react";
import SiteLogo from "./SiteLogo";
import SearchEntry from "@/features/search/SearchEntry";
import clsx from "clsx";
import config from "config";

const navLinkClass = "flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md hover:bg-surface transition-colors duration-feedback";

export default function NavigationBar() {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => setHasScrolled(window.scrollY > 0);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  return (
    <nav
      aria-label="Main navigation"
      className={clsx(
        "site-nav border-b bg-page px-4 py-2.5 transition-colors duration-feedback max-[359px]:px-1 md:px-8",
        hasScrolled ? "border-border" : "border-transparent",
      )}
    >
      <div className="mx-auto flex max-w-screen-lg items-center justify-between">
        <a
          href="/"
          aria-label="Home"
          className={navLinkClass}
        >
          <SiteLogo />
        </a>

        <div className="flex flex-wrap items-center justify-end gap-0 text-sm max-[359px]:text-xs sm:gap-2 sm:text-base md:gap-4">
          {config.nav.items.map((menu) => {
            const Icon = menu.icon;

            return (
              <a
                key={menu.link}
                href={menu.link}
                title={menu.name}
                aria-label={menu.name}
                className={clsx(navLinkClass, "px-1 max-[359px]:px-0")}
              >
                <span className={clsx(menu.forceMinimal && Icon ? "hidden" : menu.autoMinimal && Icon ? "hidden md:block" : "block")}>
                  {menu.name}
                </span>
                {Icon && (
                  <span className={clsx(menu.forceMinimal ? "block" : menu.autoMinimal ? "block md:hidden" : "hidden")} aria-hidden="true">
                    <Icon size={16} />
                  </span>
                )}
              </a>
            );
          })}

          <SearchEntry />
        </div>
      </div>
    </nav>
  );
}
