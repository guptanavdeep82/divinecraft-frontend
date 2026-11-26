import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlog } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlog(slug);
  return {
    title: blog?.title ?? "Journal",
    description: blog?.excerpt,
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog?.body) notFound();

  return (
    <main className="dk-story">
      <Link href="/journal">Journal</Link>
      <p>{blog.published_label} · {blog.author}</p>
      <h1>{blog.title}</h1>
      {blog.image ? <img src={blog.image} alt="" /> : null}
      {blog.body.split(/\n\n+/).map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </main>
  );
}
