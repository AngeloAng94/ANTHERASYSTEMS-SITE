import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import PowerLeave from "./pages/PowerLeave";
import GovernAI from "./pages/GovernAI";
import AntheraLearn from "./pages/AntheraLearn";
import AgentAIer from "./pages/AgentAIer";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import SiteFrame from "./components/SiteFrame";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/powerleave" component={PowerLeave} />
      <Route path="/govern-ai" component={GovernAI} />
      <Route path="/antheralearn" component={AntheraLearn} />
      <Route path="/anthera-learn" component={AntheraLearn} />
      <Route path="/agent-aier" component={AgentAIer} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/terms-of-service" component={TermsOfService} />
        <Route path="/terms" component={TermsOfService} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        switchable
      >
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-background text-foreground">
              <Navbar />
              <SiteFrame>
                <Router />
              </SiteFrame>
              <Footer />
            </div>
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
