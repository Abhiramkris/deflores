import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "../../../components/Nav";
import Footer from "../../../components/Footer";
import blogsData from "../../data/blogs.json";
import type { BlogPost } from "../BlogClient";

const posts = blogsData as BlogPost[];

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return {
      title: "Journal Story | De Flores Haute Couture",
    };
  }

  return {
    title: `${post.title} | De Flores Journal`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.image ? [{ url: post.image }] : [],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const secondaryImage = post.gallery && post.gallery[1] ? post.gallery[1] : null;

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Nav />
      <main className="w-full py-12 sm:py-16 md:py-24">
        <article className="max-w-4xl mx-auto px-6 md:px-12 space-y-10">
          <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-grey">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog/" className="hover:text-ink transition-colors">
              Journal
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold line-clamp-1">{post.category}</span>
          </div>

          <header className="space-y-5 border-b border-line pb-8">
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-coral block">
              {post.eyebrow}
            </span>
            <h1 className="font-serif text-[clamp(30px,4.5vw,52px)] font-normal text-ink leading-[1.12]">
              {post.title}
            </h1>
            <p className="text-[15px] sm:text-[17px] text-grey leading-relaxed font-light">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] uppercase tracking-[0.18em] text-grey">
              <span className="text-ink font-medium">{post.author}</span>
              <span>·</span>
              <span>{post.location}</span>
              <span>·</span>
              <span>{post.date}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
          </header>

          <div className="relative aspect-[16/10] w-full bg-phBg border border-line overflow-hidden">
            <Image
              src={post.image}
              alt={post.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 896px"
            />
          </div>

          {post.quote && (
            <blockquote className="border-l-2 border-coral pl-6 py-2 my-4">
              <p className="font-serif italic text-xl sm:text-2xl text-ink leading-relaxed font-normal">
                “{post.quote}”
              </p>
            </blockquote>
          )}

          <div className="space-y-8">
            {post.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-serif text-2xl font-normal text-ink">
                  {section.heading}
                </h2>
                <p className="text-[15px] sm:text-[16px] leading-[1.85] text-ink/85 font-light">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {secondaryImage && secondaryImage !== post.image && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center border border-line bg-white p-6">
              <div className="sm:col-span-5 relative aspect-[3/4] w-full bg-phBg overflow-hidden border border-line">
                <Image
                  src={secondaryImage}
                  alt={`${post.title} atelier detail`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 320px"
                />
              </div>
              <div className="sm:col-span-7 space-y-4">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-coral block">
                  FROM THE ATELIER ARCHIVE
                </span>
                <h3 className="font-serif text-2xl font-normal text-ink">
                  Experience This Silhouette in Person
                </h3>
                <p className="text-[13px] text-grey leading-relaxed font-light">
                  Visit our Athani, Cochin studio near Airport Road or book a virtual consultation to explore fabrics, custom color palettes, and tailored fittings.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/contact/"
                    className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors"
                  >
                    Book Consultation
                  </Link>
                  <Link
                    href="/explore/"
                    className="border border-line hover:border-ink text-ink text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors"
                  >
                    Explore Couture →
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="pt-8 border-t border-line flex items-center justify-between">
            <Link
              href="/blog/"
              className="text-[11px] uppercase tracking-[0.18em] font-medium text-ink hover:text-coral transition-colors"
            >
              ← Back to All Stories
            </Link>
            <Link
              href="/about/"
              className="text-[11px] uppercase tracking-[0.18em] font-medium text-grey hover:text-ink transition-colors"
            >
              About De Flores →
            </Link>
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <section className="max-w-[1280px] mx-auto px-6 min-[900px]:px-12 mt-20 pt-16 border-t border-line space-y-8">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-coral block">
                  CONTINUE READING
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-ink">
                  More Ramp Walk & Local Stories
                </h2>
              </div>
              <Link
                href="/blog/"
                className="text-[11px] uppercase tracking-[0.18em] font-medium text-ink hover:text-coral transition-colors"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/blog/${rel.slug}/`}
                  className="flex flex-col border border-line bg-white group hover:border-ink transition-colors overflow-hidden"
                >
                  <div className="relative aspect-[16/10] w-full bg-phBg overflow-hidden border-b border-line">
                    <Image
                      src={rel.image}
                      alt={rel.title}
                      fill
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-coral block">
                      {rel.category}
                    </span>
                    <h3 className="font-serif text-lg font-normal text-ink group-hover:text-coral transition-colors leading-snug">
                      {rel.title}
                    </h3>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-grey block pt-1">
                      {rel.date} · {rel.readTime}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
