"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";

export interface BlogPost {
  slug: string;
  category: string;
  eyebrow: string;
  title: string;
  date: string;
  readTime: string;
  author: string;
  location: string;
  image: string;
  gallery: string[];
  excerpt: string;
  quote: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
}

const CATEGORIES = ["All", "Ramp Walk News", "Local News", "Craftsmanship", "Bridal Styling"];

export default function BlogClient({ posts }: { posts: BlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return posts;
    return posts.filter((p) => p.category === activeCategory);
  }, [posts, activeCategory]);

  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);

  return (
    <main className="w-full bg-paper text-ink py-12 sm:py-16 md:py-24">
      <div className="max-w-[1280px] mx-auto px-6 min-[900px]:px-12 space-y-12">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-grey">
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink font-semibold">Journal & News</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-line pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] uppercase tracking-[0.22em] font-medium text-coral block">
              THE DE FLORES JOURNAL
            </span>
            <h1 className="font-serif text-[clamp(32px,5vw,56px)] font-normal text-ink leading-[1.08]">
              Ramp Walk News, Local Stories & Atelier Notes.
            </h1>
            <p className="text-[14px] sm:text-[15px] text-grey leading-relaxed font-light">
              Dispatches from our Cochin couture studio—covering bridal runway highlights, regional handloom partnerships, and bespoke craftsmanship.
            </p>
          </div>

          <Link
            href="/explore/"
            className="text-[11px] uppercase tracking-[0.18em] font-medium text-ink hover:text-coral border border-line px-5 py-3 transition-colors self-start md:self-auto whitespace-nowrap"
          >
            Explore Couture →
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-medium border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-ink text-white border-ink"
                    : "bg-paper text-grey border-line hover:border-ink hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {featuredPost && (
          <Link
            href={`/blog/${featuredPost.slug}/`}
            className="grid grid-cols-1 lg:grid-cols-12 border border-line bg-white group overflow-hidden hover:border-ink transition-colors"
          >
            <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px] bg-phBg overflow-hidden">
              <Image
                src={featuredPost.image}
                alt={featuredPost.title}
                fill
                priority
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
              <span className="absolute top-4 left-4 bg-paper/95 text-ink text-[9px] font-semibold tracking-[0.2em] uppercase px-3 py-1.5 border border-line">
                Featured · {featuredPost.category}
              </span>
            </div>

            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-grey">
                  <span className="text-coral font-semibold">{featuredPost.eyebrow}</span>
                  <span>·</span>
                  <span>{featuredPost.date}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-ink leading-snug group-hover:text-coral transition-colors">
                  {featuredPost.title}
                </h2>
                <p className="text-[14px] text-grey leading-relaxed font-light">
                  {featuredPost.excerpt}
                </p>
              </div>

              <div className="pt-5 border-t border-line/70 flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                <span className="text-grey">
                  {featuredPost.location} · {featuredPost.readTime}
                </span>
                <span className="font-semibold text-ink group-hover:text-coral transition-colors">
                  Read Story →
                </span>
              </div>
            </div>
          </Link>
        )}

        {remainingPosts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {remainingPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}/`}
                className="flex flex-col border border-line bg-white group hover:border-ink transition-colors overflow-hidden"
              >
                <div className="relative aspect-[4/3] w-full bg-phBg overflow-hidden border-b border-line">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 bg-paper/95 text-ink text-[9px] font-semibold tracking-[0.18em] uppercase px-2.5 py-1 border border-line">
                    {post.category}
                  </span>
                </div>

                <div className="p-6 flex flex-col justify-between flex-1 gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-grey">
                      <span>{post.date}</span>
                      <span>·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="font-serif text-xl font-normal text-ink leading-snug group-hover:text-coral transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-[13px] text-grey leading-relaxed font-light">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-line/60 flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                    <span className="text-grey">{post.location}</span>
                    <span className="font-semibold text-ink group-hover:text-coral transition-colors">
                      Read Article →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
