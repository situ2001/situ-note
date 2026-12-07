import { useEffect, useState } from "react";
import { ColorSwitch } from "@carbon/icons-react";
import SiteLogo from "./SiteLogo";
import SearchEntry from "@/features/search/SearchEntry";
import clsx from "clsx";
import config from "config";

const navLinkClass = "site-nav-link flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md hover:bg-surface transition-colors duration-feedback";

export default function NavigationBar({ pathname }: { pathname: string }) {
  const [hasScrolled, setHasScrolled] = useState(false);
  const currentPath = pathname.replace(/\/$/, "") || "/";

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
          aria-current={currentPath === "/" ? "page" : undefined}
          className={navLinkClass}
        >
          <SiteLogo />
        </a>

        <div className="flex flex-wrap items-center justify-end gap-0 text-sm max-[359px]:text-xs sm:gap-2 sm:text-base md:gap-4">
          {config.nav.items.map((menu) => {
            const Icon = menu.icon;
            const isCurrentPage = currentPath === menu.link;
            const isCurrentSection = currentPath.startsWith(menu.link + "/");

            return (
              <a
                key={menu.link}
                href={menu.link}
                title={menu.name}
                aria-label={menu.name}
                aria-current={isCurrentPage ? "page" : isCurrentSection ? "location" : undefined}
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
          <div className="relative grid size-11 shrink-0 place-items-center rounded-md text-secondary hover:bg-surface transition-colors duration-feedback">
            <ColorSwitch size={18} aria-hidden="true" className="pointer-events-none" />
            <select
              id="site-theme"
              aria-label="Theme"
              title="Theme"
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-md bg-transparent text-transparent [&_option]:bg-page [&_option]:text-content"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
}
