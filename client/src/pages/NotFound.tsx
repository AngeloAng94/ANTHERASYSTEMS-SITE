import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center"
      style={{
        background: isDark
          ? "linear-gradient(to bottom right, #020617, #0f172a)"
          : "linear-gradient(to bottom right, #f8fafc, #e2e8f0)",
      }}
    >
      <Card
        className="w-full max-w-lg mx-4 shadow-lg border-0 backdrop-blur-sm"
        style={{ background: isDark ? "rgba(15,23,42,0.9)" : "rgba(255,255,255,0.8)" }}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse" />
              <AlertCircle className="relative h-16 w-16 text-red-500" />
            </div>
          </div>

          <h1 className={`text-4xl font-bold mb-2 ${isDark ? "text-white" : "text-slate-900"}`}>404</h1>

          <h2 className={`text-xl font-semibold mb-4 ${isDark ? "text-slate-200" : "text-slate-700"}`}>
            {t("notfound.heading")}
          </h2>

          <p className={`mb-8 leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
            {t("notfound.text")}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={handleGoHome}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Home className="w-4 h-4 mr-2" />
              {t("notfound.home")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
