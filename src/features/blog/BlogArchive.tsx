import type { Post } from "./blog";
import { BlogListItem } from "./BlogListItem";

export interface ArchiveYear {
  year: number;
  posts: Post[];
}

export default function BlogArchive({ years }: { years: ArchiveYear[] }) {
  return (
    <div className="space-y-12">
      {years.map(({ year, posts }) => (
        <section className="flex gap-4 md:gap-8" key={year}>
          <div className="w-16 md:w-24 shrink-0 relative">
            <span className="sticky top-20 block text-3xl md:text-4xl tabular-nums select-none text-decoration">
              {year}
            </span>
          </div>
          <ul className="flex-1 min-w-0 border-l border-border pl-4 md:pl-8">
            {posts.map((post) => (
              <li key={post.id}>
                <BlogListItem id={post.id} title={post.data.title} date={post.data.date.toISOString()} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
