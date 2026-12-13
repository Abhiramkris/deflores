import Link from "next/link";
import Nav from "./Nav";
import Footer from "./Footer";

interface PolicySection {
  heading: string;
  body: string;
}

interface PolicyPageProps {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: PolicySection[];
}

export default function PolicyPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: PolicyPageProps) {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Nav />
      <main className="w-full py-12 sm:py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-6 md:px-12 space-y-12">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-grey">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold">{title}</span>
          </div>

          <header className="space-y-4 border-b border-line pb-8">
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-coral block">
              {eyebrow}
            </span>
            <h1 className="font-serif text-[clamp(30px,4.5vw,52px)] font-normal text-ink leading-tight">
              {title}
            </h1>
            <p className="text-xs uppercase tracking-[0.18em] text-grey">
              Last Updated: {updated}
            </p>
            <p className="text-[15px] leading-[1.75] text-ink/85 pt-2">
              {intro}
            </p>
          </header>

          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-2 border-b border-line/60 pb-6">
                <h2 className="font-serif text-xl sm:text-2xl font-normal text-ink">
                  {section.heading}
                </h2>
                <p className="text-[14px] sm:text-[15px] leading-[1.8] text-grey font-light">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="border border-line bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-coral block">
                ATELIER ASSISTANCE
              </span>
              <p className="font-serif text-lg text-ink">
                Have questions about your bespoke commission?
              </p>
            </div>
            <Link
              href="/contact/"
              className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3.5 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Contact Studio →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
