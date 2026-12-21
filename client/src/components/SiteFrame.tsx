/*
 * Shared frame for every page: ambient background behind the content,
 * mouse-following glow on cards/buttons, and a per-page tab title and
 * meta description (built only from texts already on the site).
 */

import { useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "wouter";
import AmbientBackground from "@/components/motion/AmbientBackground";
import usePointerGlow from "@/components/motion/usePointerGlow";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";

const SITE = "ANTHERA Systems";
const HOME_TITLE = "ANTHERA Systems — Empowering Intelligent Systems";

type Meta = { title: string; desc?: string };

function usePageMeta() {
  const [location] = useLocation();
  const { t } = useLanguage();
  const defaultDesc = useRef<string | null>(null);

  useEffect(() => {
    const tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (defaultDesc.current === null) defaultDesc.current = tag?.content ?? "";

    const routes: Record<string, Meta> = {
      "/powerleave": { title: "PowerLeave", desc: t("home.products.pl.desc") },
      "/govern-ai": { title: "GOVERN.AI", desc: t("home.products.gov.desc") },
      "/agent-aier": { title: "agentAIer", desc: t("home.products.aa.desc") },
      "/antheralearn": { title: "AntheraLearn", desc: t("home.products.al.desc") },
      "/anthera-learn": { title: "AntheraLearn", desc: t("home.products.al.desc") },
      "/about": { title: t("nav.about"), desc: t("about.hero.desc") },
      "/contact": { title: t("nav.contact"), desc: t("contact.hero.desc") },
      "/privacy-policy": { title: `${t("privacy.title1")} ${t("privacy.title2")}`, desc: t("privacy.subtitle") },
      "/privacy": { title: `${t("privacy.title1")} ${t("privacy.title2")}`, desc: t("privacy.subtitle") },
      "/terms-of-service": { title: `${t("terms.title1")} ${t("terms.title2")}`, desc: t("terms.subtitle") },
      "/terms": { title: `${t("terms.title1")} ${t("terms.title2")}`, desc: t("terms.subtitle") },
    };
    const path = location.replace(/\/+$/, "") || "/";
    const meta = path === "/" ? null : routes[path] ?? { title: t("notfound.heading") };
    document.title = meta ? `${meta.title} — ${SITE}` : HOME_TITLE;
    if (tag) tag.content = meta?.desc || defaultDesc.current || "";
  }, [location, t]);
}

export default function SiteFrame({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const [location] = useLocation();
  const ref = useRef<HTMLElement>(null);
  usePointerGlow(ref);
  usePageMeta();

  return (
    <main ref={ref} className={`flex-1 relative isolate ${theme === "dark" ? "ambient-dark" : "ambient-light"}`}>
      <AmbientBackground routeKey={location} />
      {children}
    </main>
  );
}
