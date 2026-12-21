/*
 * ANTHERA Systems — Home Page
 * Design: Atmospheric Dark Elegance (with light mode support)
 * i18n: IT/EN via useLanguage()
 *
 * Motion: 3D hero, then a breathing ambient layer, one-shot scroll reveals,
 * mouse-following glows on cards/buttons and real counters. Everything is
 * CSS transform/opacity, paused off-screen, and off with prefers-reduced-motion.
 */

import { Link } from "wouter";
import { Shield, Zap, CheckCircle, Users, GraduationCap, Bot } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import ProductLogo from "@/components/ProductLogo";
import HeroSection from "@/components/hero/HeroSection";
import Reveal from "@/components/motion/Reveal";
import AmbientBackground from "@/components/motion/AmbientBackground";
import usePointerGlow from "@/components/motion/usePointerGlow";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";

const POWERLEAVE_LOGO = "/products/powerleave.svg";
const GOVERNAI_LOGO = "https://files.manuscdn.com/user_upload_by_module/session_file/106888006/BUWqAlpijMFoFFyR.png";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Counts up to a number that is already on the site, once, when it scrolls into view. */
function Counter({ target, suffix = "" }: { target: string; suffix?: string }) {
  const num = parseInt(target.replace(/\D/g, ""), 10);
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const start = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      if (prefersReducedMotion()) {
        setCount(num);
        return;
      }
      const duration = 1600;
      let t0 = 0;
      const step = (now: number) => {
        if (!t0) t0 = now;
        const p = Math.min((now - t0) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3); // ease-out: fast start, gentle landing
        setCount(Math.round(eased * num));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === "undefined") {
      setCount(num);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    // Safety net: never leave the number stuck at 0 if the observer never fires.
    const fallback = window.setTimeout(() => {
      if (!startedRef.current && el.getBoundingClientRect().top < window.innerHeight) start();
    }, 4000);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
      cancelAnimationFrame(raf);
      if (startedRef.current) setCount(num);
    };
  }, [num]);

  return (
    <div ref={ref} className="font-display font-bold text-5xl md:text-6xl gradient-text-blue tabular-nums">
      <span aria-hidden="true">
        {count}
        {suffix}
      </span>
      <span className="sr-only">
        {num}
        {suffix}
      </span>
    </div>
  );
}

interface Product {
  href: string;
  /** Accent colour and the same colour as "r g b" for translucent glows. */
  color: string;
  rgb: string;
  tag: string;
  name: string;
  desc: string;
  cta: string;
  stack: string[];
  logo: string;
  logoAlt: string;
  fallback: ReactNode;
}

function ProductCard({ p, isDark, textPrimary, textSecondary }: { p: Product; isDark: boolean; textPrimary: string; textSecondary: string }) {
  return (
    <Link
      href={p.href}
      data-glow
      className="glow-card flex flex-col h-full p-6 md:p-7"
      style={
        {
          "--pc": p.rgb,
          background: isDark ? "rgba(7,10,22,0.82)" : "rgba(255,255,255,0.9)",
          borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)",
        } as CSSProperties
      }
    >
      <span
        className="self-start font-mono-brand text-[11px] tracking-wider px-3 py-1.5 rounded-md"
        style={{ color: p.color, background: `${p.color}1a` }}
      >
        {p.tag}
      </span>

      {/* Logo above the title: wide logos (GOVERN.AI) can never collide with the name */}
      <div className="mt-5 mb-4 flex flex-col items-start gap-3 min-w-0">
        <div className="h-12 max-w-full flex items-center">
          <ProductLogo src={p.logo} alt={p.logoAlt} className="h-12 w-auto max-w-full object-contain rounded-lg" fallback={p.fallback} />
        </div>
        <h3 className={`font-display font-bold text-xl leading-tight break-words max-w-full ${textPrimary}`}>{p.name}</h3>
      </div>

      <p className={`text-sm leading-relaxed mb-5 ${textSecondary}`}>{p.desc}</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {p.stack.map((tag) => (
          <span
            key={tag}
            className="font-mono-brand text-[10px] px-2.5 py-1 rounded border"
            style={{ color: p.color, background: `${p.color}14`, borderColor: `${p.color}33` }}
          >
            {tag}
          </span>
        ))}
      </div>
      <span className="glow-card-cta mt-auto font-display font-semibold text-sm inline-flex items-center gap-1.5" style={{ color: p.color }}>
        {p.cta} <span aria-hidden="true" className="text-lg leading-none">→</span>
      </span>
    </Link>
  );
}

export default function Home() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";
  const rootRef = useRef<HTMLDivElement>(null);
  usePointerGlow(rootRef);

  // Sections are translucent so the ambient layer shows through; they still alternate subtly.
  const bg1 = isDark ? "transparent" : "rgba(248,250,252,0.55)";
  const bg2 = isDark ? "rgba(255,255,255,0.018)" : "rgba(241,245,249,0.7)";
  const textPrimary = isDark ? "text-white" : "text-[#0f172a]";
  const textSecondary = isDark ? "text-[#94a3b8]" : "text-[#64748b]";
  const cardBg = isDark ? "rgba(7,10,22,0.82)" : "rgba(255,255,255,0.9)";
  const cardBorder = isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)";

  const whyCards = [
    { icon: Shield, title: t("home.why.card1.title"), desc: t("home.why.card1.desc"), color: "#3b82f6", rgb: "59 130 246" },
    { icon: Zap, title: t("home.why.card2.title"), desc: t("home.why.card2.desc"), color: "#06b6d4", rgb: "6 182 212" },
    { icon: CheckCircle, title: t("home.why.card3.title"), desc: t("home.why.card3.desc"), color: "#6366f1", rgb: "99 102 241" },
    { icon: Users, title: t("home.why.card4.title"), desc: t("home.why.card4.desc"), color: "#3b82f6", rgb: "59 130 246" },
  ];

  const products: Product[] = [
    {
      href: "/powerleave",
      color: "#3b82f6",
      rgb: "59 130 246",
      tag: t("home.products.pl.tag"),
      name: t("home.products.pl.name"),
      desc: t("home.products.pl.desc"),
      cta: t("home.products.pl.cta"),
      stack: ["React 18", "FastAPI", "MongoDB", "JWT"],
      logo: "/products/powerleave.svg",
      logoAlt: "PowerLeave",
      fallback: <img src={POWERLEAVE_LOGO} alt="PowerLeave" className="h-12 w-auto rounded-lg" />,
    },
    {
      href: "/govern-ai",
      color: "#6366f1",
      rgb: "99 102 241",
      tag: t("home.products.gov.tag"),
      name: t("home.products.gov.name"),
      desc: t("home.products.gov.desc"),
      cta: t("home.products.gov.cta"),
      stack: ["FastAPI", "React", "MongoDB", "GPT"],
      logo: "/products/govern-ai.svg",
      logoAlt: "GOVERN.AI",
      fallback: <img src={GOVERNAI_LOGO} alt="GOVERN.AI" className="h-12 w-auto max-w-full object-contain rounded-lg" />,
    },
    {
      href: "/antheralearn",
      color: "#06b6d4",
      rgb: "6 182 212",
      tag: t("home.products.al.tag"),
      name: t("home.products.al.name"),
      desc: t("home.products.al.desc"),
      cta: t("home.products.al.cta"),
      stack: ["Claude AI", "FastAPI", "React", "IT/EN"],
      logo: "/products/antheralearn.svg",
      logoAlt: "AntheraLearn",
      fallback: (
        <span
          className="inline-flex items-center justify-center h-12 w-12 rounded-lg shrink-0"
          style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
        >
          <GraduationCap className="w-6 h-6 text-white" />
        </span>
      ),
    },
    {
      href: "/agent-aier",
      color: "#10b981",
      rgb: "16 185 129",
      tag: t("home.products.aa.tag"),
      name: t("home.products.aa.name"),
      desc: t("home.products.aa.desc"),
      cta: t("home.products.aa.cta"),
      stack: ["Claude AI", "FastAPI", "React", "No-code"],
      logo: "/products/agent-aier.svg",
      logoAlt: "agentAIer",
      fallback: (
        <span
          className="inline-flex items-center justify-center h-12 w-12 rounded-lg shrink-0"
          style={{ background: "linear-gradient(135deg, #10b981, #14b8a6)" }}
        >
          <Bot className="w-6 h-6 text-white" />
        </span>
      ),
    },
  ];

  return (
    <div ref={rootRef} className={`relative isolate ${isDark ? "ambient-dark" : "ambient-light"}`}>
      {/* Ambient layer behind everything below the hero */}
      <AmbientBackground coverId="home-hero" />

      {/* HERO — interactive 3D network, lazy-loaded with static fallback */}
      <HeroSection />

      {/* WHY ANTHERA */}
      <section className="py-24 md:py-32 relative" style={{ background: bg2 }}>
        <div className="container">
          <Reveal className="text-center mb-16">
            <h2 className={`font-display font-bold text-3xl md:text-4xl mb-4 ${textPrimary}`}>
              {t("home.why.title")} <span className="gradient-text-blue">ANTHERA</span>
            </h2>
            <p className={`text-lg max-w-2xl mx-auto ${textSecondary}`}>{t("home.why.desc")}</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {whyCards.map((card, i) => (
              <Reveal key={card.title} index={i} className="h-full">
                <div
                  data-glow
                  className="glow-card p-8 h-full"
                  style={{ "--pc": card.rgb, background: cardBg, borderColor: cardBorder } as CSSProperties}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: `${card.color}15` }}>
                    <card.icon className="w-6 h-6" style={{ color: card.color }} />
                  </div>
                  <h3 className={`font-display font-semibold text-lg mb-3 ${textPrimary}`}>{card.title}</h3>
                  <p className={`text-sm leading-relaxed ${textSecondary}`}>{card.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="py-24 md:py-32 relative" style={{ background: bg1 }}>
        <div className="container">
          <Reveal className="text-center mb-16">
            <h2 className={`font-display font-bold text-3xl md:text-4xl mb-4 ${textPrimary}`}>{t("home.products.title")}</h2>
            <p className={`text-lg max-w-2xl mx-auto ${textSecondary}`}>{t("home.products.desc")}</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8 max-w-7xl mx-auto">
            {products.map((p, i) => (
              <Reveal key={p.href} index={i} className="h-full min-w-0">
                <ProductCard p={p} isDark={isDark} textPrimary={textPrimary} textSecondary={textSecondary} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STATS — only numbers already published on the site */}
      <section className="py-24 md:py-32 relative" style={{ background: bg2 }}>
        <div className="container">
          <Reveal className="text-center mb-16">
            <h2 className={`font-display font-bold text-3xl md:text-4xl mb-4 ${textPrimary}`}>
              {t("home.stats.title")} <span className="gradient-text-blue">{t("home.stats.title2")}</span>
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { value: "33", suffix: "+", label: t("home.stats.stat1") },
              { value: "25", suffix: "/25", label: t("home.stats.stat2") },
              { value: "6", suffix: "", label: t("home.stats.stat3") },
            ].map((stat, i) => (
              <Reveal key={stat.label} index={i}>
                <div
                  data-glow
                  className="glow-card p-8 text-center"
                  style={{ "--pc": "59 130 246", background: cardBg, borderColor: cardBorder } as CSSProperties}
                >
                  <Counter target={stat.value} suffix={stat.suffix} />
                  <p className={`text-sm mt-4 leading-relaxed ${textSecondary}`}>{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {["GDPR", "EU AI Act", "DORA", "NIS2", "ISO 27001", "ISO 42001"].map((std, i) => (
              <Reveal key={std} index={i} delay={250}>
                <span
                  className={`inline-block font-mono-brand text-[11px] px-3 py-1.5 rounded-md border ${
                    isDark ? "bg-white/[0.04] border-white/[0.08] text-[#94a3b8]" : "bg-black/[0.03] border-black/[0.08] text-[#64748b]"
                  }`}
                >
                  {std}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 md:py-32 relative overflow-hidden" style={{ background: bg1 }}>
        <div aria-hidden="true" className="cta-glow absolute inset-0 pointer-events-none" />
        <div className="container relative z-10">
          <Reveal className="text-center max-w-3xl mx-auto">
            <h2 className={`font-display font-bold text-3xl md:text-4xl lg:text-5xl mb-6 ${textPrimary}`}>
              {t("home.cta.title1")} <span className="gradient-text-blue">{t("home.cta.title2")}</span>?
            </h2>
            <p className={`text-lg mb-10 ${textSecondary}`}>{t("home.cta.desc")}</p>
            <Link href="/contact" data-glow className="btn-hero-primary" style={{ padding: "1rem 2.5rem", fontSize: "1rem" }}>
              {t("home.cta.button")}
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
