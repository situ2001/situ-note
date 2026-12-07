import React from "react";
import * as ReactIs from "react-is";

interface CardProps {
  title: string;
  description: string;
  link?: string;

  /**
   * Can be either a React component or image URL
   */
  icon?: React.ElementType | string;
}

const ProjectCard = ({ title, description, link, icon }: CardProps) => {
  const iconComp = (() => {
    if (typeof icon === "string") {
      return (
        <img
          src={icon as string}
          alt={title}
          className="h-20 w-20 object-contain"
        />
      );
    }

    if (typeof icon === "function" && (icon as any).src !== undefined) {
      return (
        <img
          src={(icon as any).src}
          alt={title}
          className="h-20 w-20 object-contain"
        />
      );
    }

    if (ReactIs.isValidElementType(icon)) {
      const IconComponent = icon as React.ElementType;
      return (
        <IconComponent
          alt={title}
          size={80}
          className="h-20 w-20 text-secondary"
        />
      );
    }

    return (
      <span className="text-secondary text-xl font-medium">
        {title[0]}
      </span>
    );
  })();

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="block h-full"
    >
      <div className="group relative h-full min-h-30 overflow-hidden rounded-lg border border-transparent p-3 transition-colors duration-feedback ease-in-out hover:border-border hover:bg-surface">
        <div className="pointer-events-none absolute bottom-2 right-2 flex origin-bottom-right scale-100 items-center justify-center opacity-[0.06] transition-all duration-emphasis ease-out group-hover:scale-110 group-hover:opacity-[0.08] dark:opacity-[0.07] dark:group-hover:opacity-[0.1]">
          {iconComp}
        </div>

        <div className="relative flex h-full flex-col">
          <h3 className="w-fit min-w-0 leading-snug bg-no-repeat transition-[background-size] duration-emphasis ease-out [background-image:linear-gradient(var(--color-highlight),var(--color-highlight))] [background-position:left_bottom] [background-size:0%_0.5rem] group-hover:[background-size:100%_0.5rem]">
            {title}
          </h3>
          <p className="mt-1 text-secondary text-sm transition ease-in-out duration-feedback opacity-70 group-hover:opacity-90">
            {description}
          </p>
        </div>
      </div>
    </a>
  );
};

export default ProjectCard;
