import clsx from "clsx";
import type { IconType } from 'react-icons/lib';
import type { ImageMetadata } from 'astro';

import underline from './AnimatedUnderline.module.css';

type IconSize = 'sm' | 'md' | 'lg';

export interface IconLinkProps {
  link: string;
  icon: ImageMetadata | IconType;
  name: string;
  hideText?: boolean;
  size?: IconSize;
}

/**
 * A link with an icon and a name.
 */
export default function IconLink(
  props: IconLinkProps
) {
  const { link, icon, name, hideText = false, size = 'md' } = props;

  const Icon = icon;

  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <a
      className={clsx(
        "flex min-h-11 min-w-11 max-w-fit items-center justify-center gap-1 transition-transform duration-feedback hover:scale-110 active:scale-95",
        !hideText && underline['slide-in']
      )}
      aria-label={name}
      title={name}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
    >
      {typeof Icon === "function"
        ? <Icon className={sizeClasses[size]} aria-hidden="true" />
        : <img className={sizeClasses[size]} src={Icon.src} alt="" />}
      {!hideText && <span className={textSizeClasses[size]}>{name}</span>}
    </a>
  );
}
