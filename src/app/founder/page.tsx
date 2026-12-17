import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Meet the Founder — Rohan Choudhary | RUSTEAK DOT",
  description:
    "Meet Rohan Choudhary, Founder & Design Head of RUSTEAK DOT and The Rohan Interiors. Learn about his design philosophy, experience, and the vision behind RUSTEAK DOT.",
};

export default function FounderPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-ink pb-20">
      {/* ── Top Breadcrumb & Return to 360° Studio Bar ── */}
      <div className="border-b border-hairline/80 bg-white/90 backdrop-blur-xs sticky top-0 z-40">
        <div className="mx-auto max-w-[1540px] px-4 sm:px-8 lg:px-12 py-2.5 sm:py-3 flex items-center justify-between gap-2 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-ink-muted hover:text-gold-dark font-medium transition-colors group shrink-0"
          >
            <span className="text-sm transition-transform group-hover:-translate-x-1">←</span>
            <span className="uppercase tracking-widest text-[10px] sm:text-[11px] font-semibold">
              Back to 360° Studio
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] uppercase tracking-wider text-ink-faint">
            <Link href="/" className="hover:text-gold-dark hidden sm:inline">
              Home
            </Link>
            <span className="hidden sm:inline">/</span>
            <Link href="/about" className="hover:text-gold-dark hidden sm:inline">
              About Us
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="text-gold-dark font-semibold">Founder</span>
          </div>
        </div>
      </div>

      <div className="pt-10 sm:pt-14">
        <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-14">
          {/* Header */}
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 text-gold-dark text-[10px] sm:text-[11px] font-semibold tracking-[0.25em] uppercase">
              <span>MEET THE FOUNDER</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold-dark" />
              <span>RUSTEAK DOT</span>
            </div>

            <h1 className="mt-5 font-heading text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.1]">
              Rohan Choudhary
            </h1>
            <p className="mt-3 text-sm sm:text-base text-gold-dark font-medium tracking-wide uppercase">
              Founder &amp; Design Head, RUSTEAK DOT
            </p>
          </div>

          {/* Profile + Story */}
          <div className="mt-10 lg:mt-14 grid gap-8 lg:grid-cols-12 lg:gap-12 items-start">
            {/* Portrait */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-hairline bg-[#efe9df] shadow-sm">
                <Image
                  src="/clientpic.jpeg"
                  alt="Rohan Choudhary, Founder & Design Head of RUSTEAK DOT"
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>
              <div className="mt-4 border border-hairline bg-white px-5 py-4 rounded-sm">
                <p className="font-heading text-lg font-semibold text-ink">Rohan Choudhary</p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-ink-muted mt-1">
                  Founder &amp; Design Head &bull; The Rohan Interiors &amp; RUSTEAK DOT
                </p>
              </div>
            </div>

            {/* Story */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-hairline rounded-sm shadow-xs p-7 sm:p-10 lg:p-12">
                <div className="flex items-center justify-between pb-4 border-b border-hairline/80">
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] font-bold text-gold-dark">
                    THE VISION BEHIND RUSTEAK DOT
                  </span>
                  <span className="text-[11px] font-semibold text-ink-faint">
                    Jodhpur, Rajasthan
                  </span>
                </div>

                <div className="mt-6 space-y-5 text-sm sm:text-[15px] leading-relaxed text-ink-muted">
                  <p>
                    Rohan Choudhary is the founder and principal designer at{" "}
                    <strong className="text-ink font-semibold">The Rohan Interiors</strong> and the visionary behind{" "}
                    <strong className="text-ink font-semibold">RUSTEAK DOT</strong>. Bringing together creative vision, technical expertise, and a deep understanding of spatial design, he has spent over a decade shaping thoughtful and functional spaces.
                  </p>

                  <p>
                    He holds a Master&apos;s degree in Space Planning (M.Des.) from Annamalai University, Chennai, which laid the foundation for his design philosophy &mdash; one that balances aesthetics with functionality.
                  </p>

                  <p>
                    His professional journey includes working with reputed organizations such as{" "}
                    <strong className="text-ink font-semibold">Asian Paints</strong> and{" "}
                    <strong className="text-ink font-semibold">S.K. Sehgal &amp; Associates</strong>, where he gained valuable experience in spatial dynamics, materials, and diverse client requirements.
                  </p>

                  <p>
                    Alongside leading The Rohan Interiors and RUSTEAK DOT, Rohan continues to serve as a professor at{" "}
                    <strong className="text-ink font-semibold">NIF (National Institute of Fashion)</strong>, a role he has held since 2017. Through teaching and mentoring aspiring designers, he stays connected with evolving design perspectives and emerging ideas.
                  </p>

                  <p>
                    His experience at The Rohan Interiors also led him to recognise a gap in the furniture industry: the need for thoughtfully customized furniture that adapts to individual spaces rather than standard dimensions. This understanding became the inspiration behind RUSTEAK DOT.
                  </p>
                </div>

                <div className="mt-8 border-l-2 border-gold pl-5 sm:pl-6 py-1">
                  <p className="font-serif italic text-base sm:text-lg text-ink leading-relaxed">
                    &ldquo;At the heart of his approach is a simple belief: good design should not only look beautiful but should also fit seamlessly into the space and the lives of the people using it.&rdquo;
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-hairline grid gap-3 sm:grid-cols-2 text-xs sm:text-[13px] text-ink">
                  <div className="flex items-start gap-2">
                    <span className="text-gold-dark font-bold mt-0.5">✓</span>
                    <span>M.Des. in Space Planning, Annamalai University, Chennai</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-gold-dark font-bold mt-0.5">✓</span>
                    <span>Over a decade of interior &amp; spatial design experience</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-gold-dark font-bold mt-0.5">✓</span>
                    <span>Experience with Asian Paints &amp; S.K. Sehgal &amp; Associates</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-gold-dark font-bold mt-0.5">✓</span>
                    <span>Professor at NIF (National Institute of Fashion) since 2017</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href="https://wa.me/919530182514?text=Hello%20Rohan%20/%20RUSTEAK%20DOT,%20I%20would%20like%20to%20discuss%20a%20custom%20furniture%20requirement%20for%20my%20space."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-8 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center gap-2 text-xs uppercase tracking-wider font-semibold transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                  </svg>
                  <span>Connect with Rohan on WhatsApp</span>
                </a>

                <Link
                  href="/about"
                  className="h-12 px-7 rounded-full border border-hairline hover:border-gold-dark text-ink hover:text-gold-dark flex items-center justify-center text-xs uppercase tracking-wider font-semibold transition-all bg-white"
                >
                  <span>About RUSTEAK DOT</span>
                  <span className="ml-2 text-xs">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
