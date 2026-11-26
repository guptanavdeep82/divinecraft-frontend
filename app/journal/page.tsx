import type { Metadata } from "next";
import Link from "next/link";
import { Screen } from "@/components/Screen";
import { getBlogs } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Journal",
  description: "Shringar guides, festival planners and stories from the adda.",
};

export default async function Page() {
  const blogs = await getBlogs();
  if (!blogs) return <Screen name="journal" />;

  return (
    <main className="dk-journal">
      <header>
        <p>Journal</p>
        <h1>Stories from the adda</h1>
        <span>How a poshak is chosen, sized, and finished.</span>
      </header>
      {blogs.length === 0 ? <p className="dk-catalog-empty">Stories are on the way.</p> : (
        <div>
          {blogs.map((blog) => (
            <article key={blog.slug}>
              <Link href={`/journal/${blog.slug}`}>
                {blog.image ? <img src={blog.image} alt="" /> : null}
                <div>
                  <time>{blog.published_label}</time>
                  <strong>{blog.title}</strong>
                  <p>{blog.excerpt}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
