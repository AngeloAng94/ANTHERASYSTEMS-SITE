/*
 * ANTHERA GOVERN.AI — Product Page
 * Accent: #2B78D6 (institutional blue) → #6FC3F6 (cyan) | i18n + theme aware
 */

import { Link } from "wouter";
import { Database, Shield, FileText, CheckSquare, MessageSquare, Globe } from "lucide-react";
import AnimatedSection, { StaggerContainer, StaggerItem } from "@/components/AnimatedSection";
import ProductLogo from "@/components/ProductLogo";
import { PageHeroBackdrop, StatusChip } from "@/components/PageHero";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";

const techStack = ["FastAPI (Python)", "React", "MongoDB", "Audit export CSV/PDF"];

export default function GovernAI() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  const bg1 = isDark ? "transparent" : "rgba(248,250,252,0.55)";
  const bg2 = isDark ? "rgba(255,255,255,0.018)" : "rgba(241,245,249,0.7)";
  const textPrimary = isDark ? "text-white" : "text-[#0f172a]";
  const textSecondary = isDark ? "text-[#94a3b8]" : "text-[#64748b]";
  // Page header: always dark, like the home hero (readable in both themes)
  const heroDark = true;
  const heroText = "text-white";
  const heroMuted = "text-[#AEBBD3]";

  const features = [
    { icon: Database, title: t("gov.f1.title"), desc: t("gov.f1.desc") },
    { icon: Shield, title: t("gov.f2.title"), desc: t("gov.f2.desc") },
    { icon: FileText, title: t("gov.f3.title"), desc: t("gov.f3.desc") },
    { icon: CheckSquare, title: t("gov.f4.title"), desc: t("gov.f4.desc") },
    { icon: MessageSquare, title: t("gov.f5.title"), desc: t("gov.f5.desc") },
    { icon: Globe, title: t("gov.f6.title"), desc: t("gov.f6.desc") },
  ];

  const standards = [
    { name: t("gov.std1.name"), color: "#2B78D6", desc: t("gov.std1.desc") },
    { name: t("gov.std2.name"), color: "#3b82f6", desc: t("gov.std2.desc") },
    { name: t("gov.std3.name"), color: "#06b6d4", desc: t("gov.std3.desc") },
    { name: t("gov.std4.name"), color: "#2F82E0", desc: t("gov.std4.desc") },
    { name: t("gov.std5.name"), color: "#3b82f6", desc: t("gov.std5.desc") },
    { name: t("gov.std6.name"), color: "#06b6d4", desc: t("gov.std6.desc") },
  ];

  // Gradient headings: lighter on dark, deeper on light (contrast)
  const darkGradientStyle = { background: 'linear-gradient(135deg, #6FC3F6, #2B78D6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' };
  const gradientStyle = isDark ? darkGradientStyle : { background: 'linear-gradient(135deg, #2B78D6, #0E48B8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' };
  const heroGradientStyle = darkGradientStyle;

  return (
    <div style={{ ["--pc" as string]: "43 120 214" }}>
      {/* ── HERO ── */}
      <section data-ambient-cover className="page-hero relative isolate min-h-[85vh] flex items-center overflow-hidden">
        <PageHeroBackdrop accent="governai" />

        <div className="container relative z-10 pt-28 md:pt-32 pb-20">
          <div className="max-w-4xl">
            <AnimatedSection>
              <span className="inline-flex items-center gap-3 mb-6 flex-wrap">
                {/* Same pattern as agentAIer: official logo, then only "by ANTHERA", on one line. */}
                <span className="inline-flex items-center gap-3 max-w-full">
                  <ProductLogo
                    src="/products/govern-ai.svg"
                    alt="GOVERN.AI"
                    className="w-[184px] h-auto min-w-0 shrink aspect-[2270.4/800] object-contain"
                    fallback={<span className={`font-display font-bold text-xl ${heroText}`}>GOVERN.AI</span>}
                  />
                  <span className={`font-display font-normal text-sm tracking-wide whitespace-nowrap shrink-0 ${heroMuted}`}>by ANTHERA</span>
                </span>
                <StatusChip kind="live" label={t("home.hero3d.gov.status")} />
              </span>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <h1 className={`font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-[1.1] mb-6 ${heroText}`}>
                {t("gov.hero.title1")}{" "}
                <span style={heroGradientStyle}>{t("gov.hero.title2")}</span>
              </h1>
            </AnimatedSection>

            <AnimatedSection delay={0.2}>
              <p className={`text-lg md:text-xl leading-relaxed max-w-2xl mb-10 ${heroMuted}`}>
                {t("gov.hero.desc")}
              </p>
            </AnimatedSection>

            <AnimatedSection delay={0.3}>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className="px-8 py-3.5 rounded-lg font-display font-semibold text-sm inline-block text-white"
                  style={{ background: 'linear-gradient(135deg, #2563EB, #0E48B8)' }}>
                  {t("gov.hero.cta1")}
                </Link>
                <a href="https://governai-web.onrender.com" target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-lg font-display font-semibold text-sm border border-[#2B78D6]/40 text-[#2B78D6] hover:bg-[#2B78D6]/10 transition-colors">
                  {t("gov.hero.cta2")}
                </a>
                <a href="https://governai-demo-web.onrender.com" target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-lg font-display font-bold text-sm inline-block text-white border border-[#06b6d4]/60 hover:opacity-90 transition-opacity" style={{ background: 'linear-gradient(135deg, #0891b2, #2563eb)' }}>
                  {t("gov.hero.ctaDemo")}
                </a>
              </div>
              <p className={`text-sm mt-4 ${heroMuted}`}>{t("gov.hero.demoNote")}</p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24 md:py-32" style={{ background: bg2 }}>
        <div className="container">
          <AnimatedSection className="text-center mb-16">
            <h2 className={`font-display font-bold text-3xl md:text-4xl mb-4 ${textPrimary}`}>
              {t("gov.features.title1")}{" "}
              <span style={gradientStyle}>{t("gov.features.title2")}</span>{" "}
              {t("gov.features.title3")}
            </h2>
          </AnimatedSection>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto" staggerDelay={0.1}>
            {features.map((f) => (
              <StaggerItem key={f.title}>
                <div className="glass-card-hover p-7 h-full" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(43,120,214,0.3)' : '1px solid rgba(43,120,214,0.15)' }}>
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 bg-[#2B78D6]/10">
                    <f.icon className="w-5 h-5 text-[#2B78D6]" />
                  </div>
                  <h3 className={`font-display font-semibold text-base mb-2 ${textPrimary}`}>{f.title}</h3>
                  <p className={`text-sm leading-relaxed ${textSecondary}`}>{f.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ── STANDARD COMPLIANCE ── */}
      <section className="py-24 md:py-32" style={{ background: bg1 }}>
        <div className="container">
          <AnimatedSection className="text-center mb-16">
            <h2 className={`font-display font-bold text-3xl md:text-4xl mb-4 ${textPrimary}`}>
              {t("gov.standards.title1")}{" "}
              <span style={gradientStyle}>{t("gov.standards.title2")}</span>
            </h2>
            <p className={`text-base max-w-2xl mx-auto ${textSecondary}`}>{t("gov.standards.note")}</p>
          </AnimatedSection>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto" staggerDelay={0.08}>
            {standards.map((std) => (
              <StaggerItem key={std.name}>
                <div className="glass-card p-6 h-full" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.08)' }}>
                  <div className="w-3 h-3 rounded-full mb-4" style={{ background: std.color, boxShadow: `0 0 12px ${std.color}60` }} />
                  <h3 className="font-display font-bold text-lg mb-1" style={{ color: std.color }}>{std.name}</h3>
                  <p className={`text-sm ${textSecondary}`}>{std.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ── STACK TECNICO ── */}
      <section className="py-20" style={{ background: bg2 }}>
        <div className="container">
          <AnimatedSection className="text-center">
            <h2 className={`font-display font-bold text-2xl mb-8 ${textPrimary}`}>{t("gov.stack.title")}</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {techStack.map((tech) => (
                <span key={tech} className="font-mono-brand text-sm px-5 py-2.5 rounded-lg bg-[#2B78D6]/10 text-[#2B78D6] border border-[#2B78D6]/20">
                  {tech}
                </span>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ── ACCESS ── */}
      <section className="py-24 md:py-32" style={{ background: bg1 }}>
        <div className="container">
          <AnimatedSection className="max-w-3xl mx-auto">
            <div className="glass-card p-8 md:p-12 text-center" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(43,120,214,0.3)' : '1px solid rgba(43,120,214,0.15)' }}>
              <h2 className={`font-display font-bold text-3xl md:text-4xl mb-4 ${textPrimary}`}>
                {t("gov.access.title1")}{" "}
                <span style={gradientStyle}>{t("gov.access.title2")}</span>
              </h2>
              <p className={`text-lg mb-8 ${textSecondary}`}>{t("gov.access.desc")}</p>
              <Link href="/contact" className="px-8 py-3.5 rounded-lg font-display font-semibold text-sm inline-block text-white"
                style={{ background: 'linear-gradient(135deg, #2563EB, #0E48B8)' }}>
                {t("pl.pricing.contact")}
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}
