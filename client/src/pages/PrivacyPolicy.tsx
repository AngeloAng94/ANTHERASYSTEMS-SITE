import { PageHeroBackdrop } from "@/components/PageHero";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";
import AnimatedSection from "@/components/AnimatedSection";

export default function PrivacyPolicy() {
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

  // Sub-processors per service; texts are privacy.s8.<id>.data, .p1…pN (active) and .i1…iN (not active by default)
  const providers = [
    { id: "site", name: t("privacy.s8.site"), active: 2, idle: 0 },
    { id: "pl", name: "PowerLeave", active: 2, idle: 2 },
    { id: "gov", name: "GOVERN.AI", active: 2, idle: 2 },
    { id: "al", name: "AntheraLearn", active: 4, idle: 0 },
    { id: "aa", name: "agentAIer", active: 3, idle: 1 },
  ];
  const providerList = (label: string, prefix: string, count: number) =>
    count > 0 && (
      <div className="mt-3">
        <p className={`mb-1.5 text-sm font-semibold ${textPrimary}`}>{label}</p>
        <ul className="space-y-2">
          {Array.from({ length: count }, (_, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] flex-shrink-0 mt-2.5" />
              <span>{t(`${prefix}${i + 1}`)}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  const sections = [
    { title: t("privacy.s1.title"), content: <p className={textSecondary}>{t("privacy.s1.text")}<br /><span className="mt-3 block font-mono text-[#3b82f6]">info@antherasystems.com</span></p> },
    { title: t("privacy.s2.title"), content: (<><p className={`mb-4 ${textSecondary}`}>{t("privacy.s2.intro")}</p><ul className={`space-y-2 ${textSecondary}`}>{[t("privacy.s2.i1"),t("privacy.s2.i2"),t("privacy.s2.i3"),t("privacy.s2.i4")].map((item,i)=><li key={i} className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] flex-shrink-0" />{item}</li>)}</ul></>) },
    { title: t("privacy.s3.title"), content: (<><p className={`mb-4 ${textSecondary}`}>{t("privacy.s3.intro")}</p><ul className={`space-y-2 ${textSecondary}`}>{[t("privacy.s3.i1"),t("privacy.s3.i2"),t("privacy.s3.i3"),t("privacy.s3.i4")].map((item,i)=><li key={i} className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] flex-shrink-0" />{item}</li>)}</ul></>) },
    { title: t("privacy.s4.title"), content: <p className={textSecondary}>{t("privacy.s4.text")}</p> },
    { title: t("privacy.s5.title"), content: <p className={textSecondary}>{t("privacy.s5.text")}</p> },
    { title: t("privacy.s6.title"), content: (<><p className={`mb-4 ${textSecondary}`}>{t("privacy.s6.intro")}</p><ul className={`space-y-2 ${textSecondary}`}>{[t("privacy.s6.i1"),t("privacy.s6.i2"),t("privacy.s6.i3"),t("privacy.s6.i4"),t("privacy.s6.i5"),t("privacy.s6.i6")].map((item,i)=><li key={i} className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] flex-shrink-0" />{item}</li>)}</ul></>) },
    { title: t("privacy.s7.title"), content: <p className={textSecondary}>{t("privacy.s7.text")}</p> },
    { title: t("privacy.s8.title"), content: (
      <div className={`space-y-6 ${textSecondary}`}>
        <p>{t("privacy.s8.intro")}</p>
        {providers.map((p) => (
          <div key={p.id}>
            <h3 className={`font-display font-semibold text-lg mb-1 ${textPrimary}`}>{p.name}</h3>
            <p className="text-sm">{t(`privacy.s8.${p.id}.data`)}</p>
            {providerList(t("privacy.s8.active"), `privacy.s8.${p.id}.p`, p.active)}
            {providerList(t("privacy.s8.idle"), `privacy.s8.${p.id}.i`, p.idle)}
          </div>
        ))}
        <p>{t("privacy.s8.transfer")}</p>
        <p>{t("privacy.s8.retention")}</p>
      </div>
    ) },
  ];

  return (
    <div className={`min-h-screen ${textPrimary}`}>
      {/* Hero */}
      <section data-ambient-cover className="page-hero relative isolate pt-36 pb-20 px-4 overflow-hidden">
        <PageHeroBackdrop accent="brand" />

        <div className="container relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border mb-6" style={{ borderColor: "rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)" }}>
            <span className="text-xs font-mono tracking-wider text-[#3b82f6]">{t("privacy.badge")}</span>
          </div>
          <h1 className={`font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-[1.1] mb-6 ${heroText}`}>
            {t("privacy.title1")}{" "}
            <span className="gradient-text-blue">{t("privacy.title2")}</span>
          </h1>
          <p className={`text-lg ${heroMuted} max-w-2xl`}>{t("privacy.subtitle")}</p>
          <p className={`mt-4 text-sm ${heroMuted}`}>{t("privacy.updated")}</p>
          <p className="mt-3 text-xs font-mono text-[#f59e0b]">{t("privacy.owner.todo")}</p>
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
            <p className={`mb-4 ${textSecondary}`}>{t("privacy.cta.question")}</p>
            <Link href="/contact">
              <button className="px-6 py-3 rounded-xl bg-[#3b82f6] text-white font-semibold hover:bg-[#2563eb] transition-colors">
                {t("privacy.cta.btn")}
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
