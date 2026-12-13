import { Metadata } from "next";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import blogsData from "../data/blogs.json";
import BlogClient, { BlogPost } from "./BlogClient";

export const metadata: Metadata = {
  title: "Journal, Ramp Walk & Local News | De Flores Haute Couture",
  description:
    "Explore De Flores runway ramp walk highlights, Cochin atelier local news, handloom collaborations, and bridal craftsmanship stories.",
};

export default function BlogPage() {
  const posts = blogsData as BlogPost[];

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Nav />
      <BlogClient posts={posts} />
      <Footer />
    </div>
  );
}
