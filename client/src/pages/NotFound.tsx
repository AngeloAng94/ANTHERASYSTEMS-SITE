import { Compass, Home } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageHeroBackdrop } from "@/components/PageHero";
import AnimatedSection from "@/components/AnimatedSection";

/* 404 in the same language as the rest of the site: dark header, glass card. */
export default function NotFound() {
  const { t } = useLanguage();

  return (
    <section data-ambient-cover className="page-hero relative isolate min-h-screen w-full flex items-center justify-center overflow-hidden px-4 pt-24 pb-16">
      <PageHeroBackdrop accent="brand" />
      <AnimatedSection className="w-full max-w-lg">
        <div className="rounded-2xl border border-white/10 bg-[#0B1226]/60 backdrop-blur-xl p-8 sm:p-10 text-center shadow-[0_24px_60px_-28px_rgba(0,0,0,0.8)]">
          <div className="flex justify-center mb-6">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[#6FC3F6]/25 bg-[#2F82E0]/10">
              <Compass className="h-8 w-8 text-[#6FC3F6]" aria-hidden="true" />
            </span>
          </div>
          <h1 className="font-display text-5xl font-bold mb-2 hero-gradient-text">404</h1>
          <h2 className="font-display text-xl font-semibold mb-4 text-white">{t("notfound.heading")}</h2>
          <p className="mb-8 leading-relaxed text-[#AEBBD3]">{t("notfound.text")}</p>
          <Link href="/" className="btn-hero-primary" data-glow>
            <Home className="w-4 h-4" aria-hidden="true" />
            {t("notfound.home")}
          </Link>
        </div>
      </AnimatedSection>
    </section>
  );
}
