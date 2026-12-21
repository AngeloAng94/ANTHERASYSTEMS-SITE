/*
 * ANTHERA Systems — Contact Page
 * Design: Atmospheric Dark Elegance | i18n + theme aware
 */
import { useState } from "react";
import { Link } from "wouter";
import { Mail, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";
import AnimatedSection from "@/components/AnimatedSection";
import { PageHeroBackdrop } from "@/components/PageHero";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";


export default function Contact() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";
  const bg2 = isDark ? "rgba(255,255,255,0.018)" : "rgba(241,245,249,0.7)";
  const textPrimary = isDark ? "text-white" : "text-[#0f172a]";
  const textSecondary = isDark ? "text-[#94a3b8]" : "text-[#64748b]";
  // Page header: always dark, like the home hero (readable in both themes)
  const heroDark = true;
  const heroText = "text-white";
  const heroMuted = "text-[#AEBBD3]";

  const inputClasses = isDark
    ? "w-full px-4 py-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-[#64748b] focus:border-[#3b82f6]/50 focus:outline-none focus:ring-1 focus:ring-[#3b82f6]/30 transition-colors"
    : "w-full px-4 py-3 rounded-lg bg-black/[0.03] border border-black/[0.08] text-[#0f172a] text-sm placeholder-[#94a3b8] focus:border-[#3b82f6]/50 focus:outline-none focus:ring-1 focus:ring-[#3b82f6]/30 transition-colors";

  const selectBg = isDark ? "#0f172a" : "#f1f5f9";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    interest: "",
    message: "",
    privacyConsent: false,
  });

  const [submitted, setSubmitted] = useState(false);
  // Show the consent as invalid only after a submit attempt, never on first view.
  const [consentError, setConsentError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error(t("contact.form.error"));
      return;
    }
    if (!formData.privacyConsent) {
      setConsentError(true);
      toast.error(t("contact.form.privacy.error"));
      return;
    }

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          "form-name": "contact",
          ...formData,
          privacyConsent: formData.privacyConsent ? "yes" : "no",
        }).toString(),
      });

      if (response.ok) {
        setSubmitted(true);
        toast.success(t("contact.form.toast"));
      } else {
        throw new Error("Netlify form submission failed");
      }
    } catch (error) {
      toast.error("Error sending message. Please try again.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ ["--pc" as string]: "47 130 224" }}>
      {/* ── HERO ── */}
      <section data-ambient-cover className="page-hero relative isolate min-h-[50vh] flex items-center overflow-hidden">
        <PageHeroBackdrop accent="brand" />

        <div className="container relative z-10 pt-28 md:pt-32 pb-16">
          <div className="max-w-4xl">
            <AnimatedSection>
              <h1 className={`font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-[1.1] mb-6 ${heroText}`}>
                {t("contact.hero.title")}
              </h1>
            </AnimatedSection>
            <AnimatedSection delay={0.15}>
              <p className={`text-lg md:text-xl leading-relaxed max-w-2xl ${heroMuted}`}>
                {t("contact.hero.desc")}
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ── FORM + INFO ── */}
      <section className="py-24 md:py-32" style={{ background: bg2 }}>
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 max-w-6xl mx-auto">
            {/* Form */}
            <AnimatedSection className="lg:col-span-3" direction="left">
              <div className="glass-card no-glow p-8 md:p-10" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(0,0,0,0.1)' }}>
                {submitted ? (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 rounded-full mx-auto mb-6 bg-[#3b82f6]/20 flex items-center justify-center">
                      <Mail className="w-8 h-8 text-[#3b82f6]" />
                    </div>
                    <h3 className={`font-display font-bold text-2xl mb-3 ${textPrimary}`}>
                      {t("contact.form.success.title")}
                    </h3>
                    <p className={`text-sm ${textSecondary}`}>
                      {t("contact.form.success.desc")}
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: "", email: "", company: "", interest: "", message: "", privacyConsent: false });
                      }}
                      className="mt-6 text-[#3b82f6] font-display font-semibold text-sm hover:underline"
                    >
                      {t("contact.form.success.again")}
                    </button>
                  </div>
                ) : (
                  <form 
                    name="contact" 
                    method="POST" 
                    data-netlify="true" 
                    onSubmit={handleSubmit} 
                    className="space-y-6"
                  >
                    {/* Hidden input for Netlify bot protection and form identification */}
                    <input type="hidden" name="form-name" value="contact" />
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${textSecondary}`}>
                          {t("contact.form.name")} *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className={inputClasses}
                          placeholder={t("contact.form.name.ph")}
                          required
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${textSecondary}`}>
                          {t("contact.form.email")} *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={inputClasses}
                          placeholder={t("contact.form.email.ph")}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${textSecondary}`}>
                          {t("contact.form.company")}
                        </label>
                        <input
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleChange}
                          className={inputClasses}
                          placeholder={t("contact.form.company.ph")}
                        />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${textSecondary}`}>
                          {t("contact.form.interest")}
                        </label>
                        <select
                          name="interest"
                          value={formData.interest}
                          onChange={handleChange}
                          className={`${inputClasses} appearance-none`}
                          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
                        >
                          <option value="" style={{ background: selectBg }}>{t("contact.form.interest.ph")}</option>
                          <option value="powerleave" style={{ background: selectBg }}>PowerLeave</option>
                          <option value="governai" style={{ background: selectBg }}>GOVERN.AI</option>
                          <option value="antheralearn" style={{ background: selectBg }}>AntheraLearn</option>
                          <option value="agent-aier" style={{ background: selectBg }}>agentAIer</option>
                          <option value="other" style={{ background: selectBg }}>{t("contact.form.interest.other")}</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${textSecondary}`}>
                        {t("contact.form.message")} *
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={5}
                        className={`${inputClasses} resize-none`}
                        placeholder={t("contact.form.message.ph")}
                        required
                      />
                    </div>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        name="privacy-consent"
                        id="privacy-consent"
                        checked={formData.privacyConsent}
                        onChange={(e) => {
                          setFormData({ ...formData, privacyConsent: e.target.checked });
                          if (e.target.checked) setConsentError(false);
                        }}
                        className={`mt-1 h-4 w-4 shrink-0 accent-[#3b82f6] ${consentError ? "outline outline-2 outline-offset-2 outline-[#f87171]" : ""}`}
                        aria-required="true"
                        aria-invalid={consentError || undefined}
                        aria-describedby={consentError ? "privacy-consent-error" : undefined}
                      />
                      <label htmlFor="privacy-consent" className={`text-sm leading-relaxed ${textSecondary}`}>
                        {t("contact.form.privacy").split("Privacy Policy")[0]}
                        <Link href="/privacy-policy" className="text-[#3b82f6] hover:underline">
                          Privacy Policy
                        </Link>
                        {t("contact.form.privacy").split("Privacy Policy")[1]} *
                      </label>
                    </div>
                    {consentError && (
                      <p id="privacy-consent-error" role="alert" className="-mt-3 text-xs text-[#f87171]">
                        {t("contact.form.privacy.error")}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="btn-gradient w-full py-3.5 rounded-lg font-display font-semibold text-sm"
                    >
                      {t("contact.form.submit")}
                    </button>
                  </form>
                )}
              </div>
            </AnimatedSection>
            {/* Info sidebar */}
            <AnimatedSection className="lg:col-span-2" direction="right">
              <div className="space-y-6">
                <div className="glass-card p-6" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(0,0,0,0.1)' }}>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#3b82f6]/10 shrink-0">
                      <Mail className="w-5 h-5 text-[#3b82f6]" />
                    </div>
                    <div>
                      <h4 className={`font-display font-semibold text-sm mb-1 ${textPrimary}`}>{t("contact.info.email")}</h4>
                      <a href="mailto:info@antherasystems.com" className="text-[#3b82f6] text-sm hover:underline">
                        info@antherasystems.com
                      </a>
                    </div>
                  </div>
                </div>
                <div className="glass-card p-6" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(0,0,0,0.1)' }}>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#6366f1]/10 shrink-0">
                      <MapPin className="w-5 h-5 text-[#6366f1]" />
                    </div>
                    <div>
                      <h4 className={`font-display font-semibold text-sm mb-1 ${textPrimary}`}>{t("contact.info.location")}</h4>
                      <p className={`text-sm ${textSecondary}`}>{t("contact.info.location.val")}</p>
                    </div>
                  </div>
                </div>
                <div className="glass-card p-6" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(0,0,0,0.1)' }}>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#06b6d4]/10 shrink-0">
                      <Clock className="w-5 h-5 text-[#06b6d4]" />
                    </div>
                    <div>
                      <h4 className={`font-display font-semibold text-sm mb-1 ${textPrimary}`}>{t("contact.info.response")}</h4>
                      <p className={`text-sm ${textSecondary}`}>{t("contact.info.response.val")}</p>
                    </div>
                  </div>
                </div>
                <div className="glass-card p-6" style={{ background: isDark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.9)', border: isDark ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(0,0,0,0.1)' }}>
                  <p className={`text-sm leading-relaxed ${textSecondary}`}>
                    {t("contact.info.direct")}{" "}
                    <a href="mailto:info@antherasystems.com" className="text-[#3b82f6] hover:underline">
                      info@antherasystems.com
                    </a>{" "}
                    {t("contact.info.direct2")}
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </div>
  );
}
