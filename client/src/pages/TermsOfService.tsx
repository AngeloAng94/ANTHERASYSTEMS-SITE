import { PageHeroBackdrop } from "@/components/PageHero";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";
import AnimatedSection from "@/components/AnimatedSection";

export default function TermsOfService() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  const textPrimary = isDark ? "text-white" : "text-[#0f172a]";
  const textSecondary = isDark ? "text-[#94a3b8]" : "text-[#64748b]";
  // Page header: always dark, like the home hero (readable in both themes)
  const heroDark = true;
  const heroText = "text-white";
  const heroMuted = "text-[#AEBBD3]";
  const cardBg = isDark ? "rgba(7,10,22,0.82)" : "rgba(255,255,255,0.92)";
  const borderColor = isDark ? "#1e293b" : "#e2e8f0";

  const sections = [
    { title: t("terms.s1.title"), content: <p className={textSecondary}>{t("terms.s1.text")}</p> },
    { title: t("terms.s2.title"), content: (<><p className={`mb-4 ${textSecondary}`}>{t("terms.s2.intro")}</p><ul className={`space-y-3 ${textSecondary}`}>{([["PowerLeave",t("terms.s2.pl")],["GOVERN.AI",t("terms.s2.gov")],["AntheraLearn",t("terms.s2.al")],["agentAIer",t("terms.s2.aa")]] as [string, string][]).map(([name,desc],i)=><li key={i} className="flex items-start gap-3"><span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] flex-shrink-0 mt-2" /><span><strong className={textPrimary}>{name}</strong> — {desc}</span></li>)}</ul></>) },
    { title: t("terms.s3.title"), content: (<><p className={`mb-4 ${textSecondary}`}>{t("terms.s3.intro")}</p><ul className={`space-y-2 ${textSecondary}`}>{[t("terms.s3.i1"),t("terms.s3.i2"),t("terms.s3.i3"),t("terms.s3.i4")].map((item,i)=><li key={i} className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] flex-shrink-0" />{item}</li>)}</ul></>) },
    { title: t("terms.s4.title"), content: (<><p className={`mb-4 ${textSecondary}`}>{t("terms.s4.intro")}</p><ul className={`space-y-2 ${textSecondary}`}>{[t("terms.s4.i1"),t("terms.s4.i2"),t("terms.s4.i3"),t("terms.s4.i4"),t("terms.s4.i5")].map((item,i)=><li key={i} className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />{item}</li>)}</ul></>) },
    { title: t("terms.s5.title"), content: <p className={textSecondary}>{t("terms.s5.text")}</p> },
    { title: t("terms.s6.title"), content: (<><p className={`mb-3 ${textSecondary}`}>{t("terms.s6.text1")}</p><p className={textSecondary}>{t("terms.s6.text2")}</p></>) },
    { title: t("terms.s7.title"), content: <p className={textSecondary}>{t("terms.s7.text")}</p> },
    { title: t("terms.s8.title"), content: <p className={textSecondary}>{t("terms.s8.text")}</p> },
    { title: t("terms.s9.title"), content: <p className={textSecondary}>{t("terms.s9.text")}</p> },
  ];

  return (
    <div className={`min-h-screen ${textPrimary}`}>
      {/* Hero */}
      <section data-ambient-cover className="page-hero relative isolate pt-36 pb-20 px-4 overflow-hidden">
        <PageHeroBackdrop accent="brand" />

        <div className="container relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border mb-6" style={{ borderColor: "rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)" }}>
            <span className="text-xs font-mono tracking-wider text-[#3b82f6]">{t("terms.badge")}</span>
          </div>
          <h1 className={`font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-[1.1] mb-6 ${heroText}`}>
            {t("terms.title1")}{" "}
            <span className="gradient-text-blue">{t("terms.title2")}</span>
          </h1>
          <p className={`text-lg ${heroMuted} max-w-2xl`}>{t("terms.subtitle")}</p>
          <p className={`mt-4 text-sm ${heroMuted}`}>{t("terms.updated")}</p>
          <p className="mt-3 text-xs font-mono text-[#f59e0b]">{t("terms.owner.todo")}</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-10">
          {sections.map((section, i) => (
            <AnimatedSection key={i}>
            <div className="rounded-2xl border p-8 backdrop-blur-md" style={{ background: cardBg, borderColor }}>
              <h2 className={`font-display font-semibold text-2xl mb-4 ${textPrimary}`}>{section.title}</h2>
              {section.content}
            </div>
            </AnimatedSection>
          ))}

          {/* CTA */}
          <div className="rounded-2xl border p-8 text-center" style={{ background: isDark ? "#0a1628" : "#eff6ff", borderColor: "#3b82f6" }}>
            <p className={`mb-2 font-semibold ${textPrimary}`}>{t("terms.cta.question")}</p>
            <p className={`mb-6 text-sm ${textSecondary}`}>{t("terms.cta.sub")}</p>
            <Link href="/contact">
              <button className="px-6 py-3 rounded-xl bg-[#3b82f6] text-white font-semibold hover:bg-[#2563eb] transition-colors">
                {t("terms.cta.btn")}
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
