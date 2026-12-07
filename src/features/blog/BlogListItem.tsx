import FormattedDate from "@/features/blog/FormattedDate";
import clsx from "clsx";

export interface BlogListItemProps {
  id: string;
  title: string;
  date: string;
}

export function BlogListItem({
  id,
  title,
  date,
}: BlogListItemProps) {
  return (
    <a
      href={`/blog/${id}`}
      title={title}
      className={
        clsx(
          "flex w-full flex-col items-baseline justify-between gap-0.5 md:flex-row md:gap-4",
          "rounded-lg py-2.5",
          "transition-all active:scale-[0.995]",
          "group",
        )
      }
    >
      <div className="flex-1">
        <span className="relative inline-block">
          {title}
          <span className="absolute bottom-0 left-0 w-0 h-px bg-current transition-all duration-emphasis ease-in-out group-hover:w-full" />
        </span>
      </div>

      <span className="shrink-0 text-sm tabular-nums text-muted">
        <FormattedDate date={date} />
      </span>
    </a>
  )
}
