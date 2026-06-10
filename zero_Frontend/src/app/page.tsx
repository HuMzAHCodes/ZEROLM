"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Crosshair,
  Layers,
  Eye,
  MessageSquare,
  Briefcase,
  TrendingUp,
  Search,
  Cpu,
  CheckCircle,
  ArrowRight,
  Quote,
  Github,
  Sparkles,
  Send,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeSwitcher } from "@/components/theme-switcher";
import Image from "next/image";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import logoLight from "@/assets/logo_light_theme.jpg";
import logoDark from "@/assets/logo_dark_theme.jpg";

/* ═══════════════════════════════════════════
   Custom Hooks for Animation System
   ═══════════════════════════════════════════ */

/** Intersection Observer hook for scroll-reveal */
function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          obs.unobserve(el);
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, isRevealed };
}

/** Animated counter hook — counts from 0 to target */
function useCountUp(target: number, duration = 1200, startCounting: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!startCounting) return;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      setValue(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, startCounting]);

  return value;
}

/* ═══════════════════════════════════════════
   Chat Demo Simulation Component
   ═══════════════════════════════════════════ */
function ChatDemo({ isVisible }: { isVisible: boolean }) {
  const [phase, setPhase] = useState(0);
  // Phases: 0=idle, 1=user msg, 2=typing, 3=ai msg1, 4=tags1, 5=typing2, 6=ai msg2, 7=tags2

  useEffect(() => {
    if (!isVisible) return;
    const delays = [300, 800, 1200, 400, 600, 800, 400, 500];
    let timeout: NodeJS.Timeout;
    let current = 0;

    const advance = () => {
      current++;
      if (current <= 7) {
        setPhase(current);
        timeout = setTimeout(advance, delays[current] || 500);
      }
    };
    timeout = setTimeout(advance, delays[0]);
    return () => clearTimeout(timeout);
  }, [isVisible]);

  return (
    <div className="flex-1 flex flex-col gap-4 p-5 overflow-hidden">
      {/* User message */}
      <div className={`flex justify-end chat-msg ${phase >= 1 ? 'chat-visible' : ''}`}>
        <div className="bg-primary/10 border border-primary/15 px-4 py-2.5 rounded-sm max-w-[85%]">
          <p className="text-sm">Can you analyze this and give me a detailed breakdown?</p>
        </div>
      </div>

      {/* Typing indicator (phase 2) */}
      {phase >= 2 && phase < 3 && (
        <div className="flex justify-start chat-msg chat-visible">
          <div className="bg-muted px-4 py-2.5 rounded-sm">
            <div className="typing-indicator">
              <div className="dot" />
              <div className="dot" />
              <div className="dot" />
            </div>
          </div>
        </div>
      )}

      {/* AI message 1 */}
      {phase >= 3 && (
        <div className="flex justify-start">
          <div className={`bg-muted px-4 py-2.5 rounded-sm max-w-[85%] space-y-2 chat-msg ${phase >= 3 ? 'chat-visible' : ''}`}>
            <p className="text-sm text-foreground">On it. Routing to the most suitable specialized model for this type of input...</p>
            {phase >= 4 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className={`text-[10px] px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/15 font-medium chat-tag ${phase >= 4 ? 'chat-visible' : ''}`}
                  style={{ animationDelay: '0ms' }}>Analyzing</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/15 font-medium chat-tag ${phase >= 4 ? 'chat-visible' : ''}`}
                  style={{ animationDelay: '120ms' }}>Specialized model selected</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/15 font-medium chat-tag ${phase >= 4 ? 'chat-visible' : ''}`}
                  style={{ animationDelay: '240ms' }}>Processing</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Typing indicator 2 (phase 5) */}
      {phase >= 5 && phase < 6 && (
        <div className="flex justify-start chat-msg chat-visible">
          <div className="bg-muted px-4 py-2.5 rounded-sm">
            <div className="typing-indicator">
              <div className="dot" />
              <div className="dot" />
              <div className="dot" />
            </div>
          </div>
        </div>
      )}

      {/* AI message 2 */}
      {phase >= 6 && (
        <div className="flex justify-start">
          <div className={`bg-muted px-4 py-2.5 rounded-sm max-w-[85%] space-y-2 chat-msg ${phase >= 6 ? 'chat-visible' : ''}`}>
            <p className="text-sm text-foreground">Done. Here&apos;s what the analysis found, along with a confidence score and the key factors that drove the result. Want me to go deeper on any part?</p>
            {phase >= 7 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className={`text-[10px] px-2 py-0.5 rounded-sm bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/15 font-medium chat-tag ${phase >= 7 ? 'chat-visible' : ''}`}
                  style={{ animationDelay: '0ms' }}>Result ready</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-sm bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/15 font-medium chat-tag ${phase >= 7 ? 'chat-visible' : ''}`}
                  style={{ animationDelay: '150ms' }}>Evidence-based</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-sm bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/15 font-medium chat-tag ${phase >= 7 ? 'chat-visible' : ''}`}
                  style={{ animationDelay: '300ms' }}>Explainable</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Animated Stat Component
   ═══════════════════════════════════════════ */
function AnimatedStat({ value, label, index }: { value: string; label: string; index: number }) {
  const { ref, isRevealed } = useScrollReveal(0.3);

  // Parse numeric stats for count-up; handle special symbols
  const isNumeric = /^\d+/.test(value);
  const numericTarget = isNumeric ? parseInt(value, 10) : 0;
  const suffix = isNumeric ? value.replace(/^\d+/, '') : '';
  const countedValue = useCountUp(numericTarget, 1000, isRevealed);

  return (
    <div
      ref={ref}
      className="bento-card md:col-span-1 flex flex-col items-center text-center gap-1.5 py-6 reveal-scale"
      style={{
        transitionDelay: `${index * 100}ms`,
        opacity: isRevealed ? 1 : undefined,
        transform: isRevealed ? 'scale(1)' : undefined,
      }}
    >
      <div className="card-glow" />
      <span className="font-headline text-2xl font-bold text-primary stat-value gradient-text relative z-10">
        {isNumeric ? `${countedValue}${suffix}` : (
          <span style={{
            opacity: isRevealed ? 1 : 0,
            transition: 'opacity 0.8s var(--ease-out-expo)',
            transitionDelay: `${index * 100 + 200}ms`,
          }}>
            {value}
          </span>
        )}
      </span>
      <p className="text-xs text-muted-foreground leading-relaxed max-w-[180px] relative z-10">{label}</p>
    </div>
  );
}


/* ═══════════════════════════════════════════
   Animated Title Component
   ═══════════════════════════════════════════ */
function AnimatedTitle({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(" ");
  let letterIndex = 0;
  
  const totalLetters = text.replace(/\s/g, '').length;
  // Last letter ends near: delay + (totalLetters * 35) + 350ms
  const stabilizeDelay = delay + (totalLetters * 35) + 400;

  return (
    <div
      className="inline-block relative no-stagger"
      style={{
        animation: `stabilization-shift 0.25s ease-out forwards`,
        animationDelay: `${stabilizeDelay}ms`,
      }}
    >
      <h1 className={className}>
        {words.map((word, wIdx) => {
          return (
            <span key={wIdx} className="inline-block whitespace-nowrap">
              {word.split("").map((letter, lIdx) => {
                const currentIdx = letterIndex++;
                
                // Deterministic pseudo-randomness for rotation & jitter based on index
                const seed = currentIdx * 37 + 43;
                const rot = (seed % 240) - 120; // -120 to +120
                const rx = (seed % 16) - 8; // -8 to +8 px jitter
                const ry = ((seed * 7) % 16) - 8; // -8 to +8 px jitter
                
                return (
                  <span
                    key={lIdx}
                    className="letter-snap origin-center"
                    style={{ 
                      display: "inline-block",
                      opacity: 0,
                      animationDelay: `${delay + currentIdx * 35}ms`,
                      animationFillMode: 'forwards',
                      transformOrigin: '50% 50%',
                      '--rot': `${rot}deg`,
                      '--jitter-x': `${rx}px`,
                      '--jitter-y': `${ry}px`,
                    } as React.CSSProperties}
                  >
                    {letter}
                  </span>
                );
              })}
              {wIdx !== words.length - 1 && <span className="inline-block">&nbsp;</span>}
            </span>
          );
        })}
      </h1>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Main Page Component
   ═══════════════════════════════════════════ */

export default function HomePage() {
  const [isSignupOpen, setSignupOpen] = useState(false);
  const [isSigninOpen, setSigninOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { toast } = useToast();
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Scroll reveal refs for each section
  const chatDemoReveal = useScrollReveal(0.2);
  const featuresHeadingReveal = useScrollReveal(0.3);
  const howItWorksHeadingReveal = useScrollReveal(0.3);
  const testimonialsHeadingReveal = useScrollReveal(0.3);
  const ctaReveal = useScrollReveal(0.2);

  // Feature cards — individual reveal
  const featureReveals = [
    useScrollReveal(0.15),
    useScrollReveal(0.15),
    useScrollReveal(0.15),
    useScrollReveal(0.15),
    useScrollReveal(0.15),
    useScrollReveal(0.15),
  ];

  // Step cards — individual reveal
  const stepReveals = [
    useScrollReveal(0.2),
    useScrollReveal(0.2),
    useScrollReveal(0.2),
    useScrollReveal(0.2),
  ];

  // Testimonial cards — individual reveal
  const testimonialReveals = [
    useScrollReveal(0.2),
    useScrollReveal(0.2),
    useScrollReveal(0.2),
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? (theme === 'system' ? resolvedTheme : theme) : 'dark';
  const logoSrc = currentTheme === 'light' ? logoLight : logoDark;

  // Check if user is already authenticated
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      api.getCurrentUser()
        .then(() => {
          router.push('/chat');
        })
        .catch(() => {
          api.logout();
        });
    }
  }, [router]);

  const handleAuthSuccess = () => {
    router.push("/chat");
  };

  const handleSwitchToSignup = () => {
    setSigninOpen(false);
    setSignupOpen(true);
    setError("");
  };

  const handleSwitchToSignin = () => {
    setSignupOpen(false);
    setSigninOpen(true);
    setError("");
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      await api.signup(email, password);
      toast({
        title: "Account created!",
        description: "Welcome to ZeroLM!",
      });
      handleAuthSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to create account");
      toast({
        title: "Error",
        description: err.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      await api.signin(email, password);
      toast({
        title: "Welcome back!",
        description: "You've been signed in successfully.",
      });
      handleAuthSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to sign in");
      toast({
        title: "Error",
        description: err.message || "Failed to sign in",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (waitlistEmail) {
      toast({
        title: "You're on the list!",
        description: "We'll notify you when ZeroLM is ready.",
      });
      setWaitlistEmail("");
    }
  };

  const features = [
    {
      icon: <Crosshair className="h-5 w-5" />,
      title: "Purpose-built models, not guesswork",
      description: "Every query is handled by a deep learning model purpose-built for that specific type of problem — not a general model attempting to approximate an answer.",
    },
    {
      icon: <Layers className="h-5 w-5" />,
      title: "Any data type, one interface",
      description: "Text, images, signals, structured data, or anything in between — ZeroLM is designed to handle diverse input types through a single conversational interface.",
    },
    {
      icon: <Eye className="h-5 w-5" />,
      title: "Transparent, explainable results",
      description: "Every answer comes with the reasoning behind it — what drove the result, how confident the model is, and what evidence supports the output.",
    },
    {
      icon: <MessageSquare className="h-5 w-5" />,
      title: "Just talk to it",
      description: "No complex dashboards, no technical setup. Ask your question naturally and let ZeroLM figure out how to answer it with the right tools.",
    },
    {
      icon: <Briefcase className="h-5 w-5" />,
      title: "Designed for professionals",
      description: "Built for people who need more than surface-level answers — researchers, analysts, and domain experts who rely on precision, not approximation.",
    },
    {
      icon: <TrendingUp className="h-5 w-5" />,
      title: "Always getting smarter",
      description: "ZeroLM's toolset expands continuously. As new specialized models emerge, they are added to the ecosystem — making your agent more capable over time.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Ask your question",
      description: "Type naturally — no commands, no syntax to learn. Attach files or data if your question needs it.",
      icon: <MessageSquare className="h-5 w-5" />,
    },
    {
      num: "02",
      title: "ZeroLM finds the right model",
      description: "The orchestration layer reads your intent and selects the specialized deep learning model — or combination of models — best suited to answer it.",
      icon: <Search className="h-5 w-5" />,
    },
    {
      num: "03",
      title: "Specialized models do the work",
      description: "Purpose-built models process your input with a level of depth and precision that general AI cannot match for domain-specific tasks.",
      icon: <Cpu className="h-5 w-5" />,
    },
    {
      num: "04",
      title: "You get a clear, grounded answer",
      description: "The result is translated into a readable response with supporting evidence, confidence indicators, and logical next steps — right inside the chat.",
      icon: <CheckCircle className="h-5 w-5" />,
    },
  ];

  const testimonials = [
    {
      quote: "The idea of routing questions to specialized models instead of relying on one generalist is such an obvious gap in how AI tools work today. ZeroLM fills it in exactly the right way.",
      name: "A.R.",
      role: "Senior Research Scientist",
    },
    {
      quote: "I've used a lot of AI tools. The difference with ZeroLM is that the answers feel grounded — you can see what drove them. That changes how much you can trust the output.",
      name: "T.M.",
      role: "Data Analyst",
    },
    {
      quote: "What I find most compelling is that ZeroLM is a platform. New specialized models can plug in as the field grows. You're not locked into whatever one model knows today.",
      name: "L.K.",
      role: "AI/ML Engineer",
    },
  ];

  const stats = [
    { value: "10×", label: "Deeper precision than general-purpose AI on specialized tasks" },
    { value: "∞", label: "Extensible — new models added as the field evolves" },
    { value: "0", label: "Vague answers — every output is grounded in a specialized model" },
    { value: "1", label: "Unified chat interface for all your AI tools" },
  ];

  return (
    <>
      <div className="flex flex-col min-h-[100dvh] home-gradient relative">
        <div className="dot-grid" />
        {/* Header */}
        <header className="px-4 lg:px-6 h-14 flex items-center fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-7xl z-50 nav-glass rounded-full border border-border shadow-sm">
          <Link href="#" className="flex items-center justify-center" prefetch={false}>
            <Image 
              src={logoSrc} 
              alt="ZeroLM Logo" 
              width={28} 
              height={28} 
              className="rounded-sm"
            />
            <span className="ml-2 text-base font-headline font-semibold tracking-tight">ZeroLM</span>
          </Link>
          <nav className="ml-auto flex gap-1 sm:gap-2 items-center">
            <Button variant="ghost" size="sm" className="hidden md:flex text-sm text-muted-foreground hover:text-foreground"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
              Features
            </Button>
            <Button variant="ghost" size="sm" className="hidden md:flex text-sm text-muted-foreground hover:text-foreground"
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              How it works
            </Button>
            <Button variant="ghost" size="sm" className="hidden lg:flex text-sm text-muted-foreground hover:text-foreground"
              onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}>
              About
            </Button>
            <ThemeSwitcher />
            <Button variant="ghost" size="sm" onClick={() => setSigninOpen(true)} className="hidden sm:flex text-sm text-muted-foreground hover:text-foreground">
              Sign In
            </Button>
            <Button size="sm" onClick={() => setSignupOpen(true)} className="text-sm h-8 px-4">Get early access</Button>
          </nav>
        </header>

        <main className="flex-1 w-full relative pt-24 pb-8">
          {/* ===== BENTO GRID ===== */}
          <div className="bento-grid">

            {/* ══════════ HERO SECTION ══════════ */}
            {/* Hero text — staggered entrance */}
            <div className="bento-card md:col-span-2 lg:col-span-2 flex flex-col justify-center gap-5 min-h-[340px] lg:min-h-[420px] hero-stagger relative">
              <div className="card-glow" />
              
              {/* Particles */}
              <div className="particle hidden sm:block" style={{ left: '10%', top: '20%', '--p-size': '4px', '--p-opacity': '0.4', '--float-x': '15px', '--float-y': '-20px', '--p-duration': '5s', '--p-delay': '0s' } as React.CSSProperties} />
              <div className="particle hidden md:block" style={{ right: '15%', top: '30%', '--p-size': '6px', '--p-opacity': '0.2', '--float-x': '-10px', '--float-y': '-25px', '--p-duration': '7s', '--p-delay': '1s' } as React.CSSProperties} />
              <div className="particle hidden sm:block" style={{ left: '40%', bottom: '20%', '--p-size': '3px', '--p-opacity': '0.3', '--float-x': '12px', '--float-y': '-15px', '--p-duration': '6s', '--p-delay': '2s' } as React.CSSProperties} />

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-primary/8 border border-primary/12 w-fit hero-badge z-10">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-medium text-muted-foreground relative z-10">Specialized AI, built different</span>
              </div>

              <AnimatedTitle
                text="AI that actually knows what it's doing"
                className="font-headline font-bold tracking-tight text-2xl sm:text-3xl md:text-[2.5rem] lg:text-[2.75rem] leading-[1.1] max-w-lg no-stagger"
                delay={200}
              />

              <p className="max-w-lg text-muted-foreground leading-relaxed text-[0.925rem]">
                <span className="font-medium text-foreground">ZeroLM</span> is a chat-style AI agent powered by specialized deep learning models — delivering precision and depth that general-purpose AI simply wasn&apos;t built for.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button
                  size="default"
                  onClick={() => setSignupOpen(true)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm h-10 px-6 group"
                >
                  Try ZeroLM
                  <ArrowRight className="ml-2 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
                <Button
                  size="default"
                  variant="outline"
                  className="text-sm h-10 px-6 text-muted-foreground"
                  onClick={() => {
                    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  See how it works
                </Button>
              </div>
            </div>

            {/* Chat Demo UI Preview — animated simulation */}
            <div
              ref={chatDemoReveal.ref}
              className={`bento-card md:col-span-2 lg:col-span-2 flex flex-col min-h-[340px] lg:min-h-[420px] p-0 overflow-hidden reveal-scale ${chatDemoReveal.isRevealed ? 'revealed' : ''}`}
            >
              <div className="card-glow" />
              {/* Window title bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20 relative z-10">
                <div className="flex items-center gap-2">
                  <div className="chat-status-dot" />
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Agent Active</span>
                </div>
                <div className="text-[10px] text-muted-foreground/60 font-mono">ZeroLM_Model_v1.4</div>
              </div>
              {/* Animated chat messages */}
              <ChatDemo isVisible={chatDemoReveal.isRevealed} />
            </div>

            {/* ══════════ STATS BAR ══════════ */}
            {stats.map((stat, i) => (
              <AnimatedStat key={i} value={stat.value} label={stat.label} index={i} />
            ))}

            {/* ══════════ WHY ZEROLM SECTION ══════════ */}
            <div
              id="features"
              ref={featuresHeadingReveal.ref}
              className={`md:col-span-2 lg:col-span-4 text-center pt-16 pb-2 section-reveal ${featuresHeadingReveal.isRevealed ? 'revealed' : ''}`}
            >
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">
                Why ZeroLM
              </p>
              <h2 className="font-headline text-xl sm:text-2xl md:text-3xl font-bold tracking-tight max-w-3xl mx-auto">
                General AI is a starting point. ZeroLM is the destination.
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground text-sm mt-3 leading-relaxed">
                Tools like ChatGPT, Gemini, and Claude are impressive — but they are generalists. When your problem demands depth, domain expertise, and precision, a generalist isn&apos;t enough. ZeroLM routes every question to a purpose-built deep learning model trained specifically for that task.
              </p>
            </div>

            {/* Feature cards — scroll reveal with stagger */}
            {features.map((feature, index) => (
              <div
                key={index}
                ref={featureReveals[index].ref}
                className={`bento-card md:col-span-1 lg:col-span-2 flex flex-col gap-3 reveal-scale ${featureReveals[index].isRevealed ? 'revealed' : ''}`}
                style={{ transitionDelay: `${(index % 2) * 120}ms` }}
              >
                <div className="card-glow" />
                <div className="inline-flex p-2.5 rounded bg-muted w-fit text-foreground feature-icon relative z-10">
                  {feature.icon}
                </div>
                <h3 className="font-headline text-base font-semibold tracking-tight relative z-10">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed relative z-10">{feature.description}</p>
              </div>
            ))}

            {/* ══════════ HOW IT WORKS SECTION ══════════ */}
            <div
              id="how-it-works"
              ref={howItWorksHeadingReveal.ref}
              className={`md:col-span-2 lg:col-span-4 text-center pt-16 pb-2 section-reveal ${howItWorksHeadingReveal.isRevealed ? 'revealed' : ''}`}
            >
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">
                How it works
              </p>
              <h2 className="font-headline text-xl sm:text-2xl md:text-3xl font-bold tracking-tight max-w-3xl mx-auto">
                One conversation. The right expert every time.
              </h2>
              <p className="max-w-2xl mx-auto text-muted-foreground text-sm mt-3 leading-relaxed">
                ZeroLM acts as an intelligent coordinator — understanding what you need, selecting the right specialized model, and delivering a clear, grounded answer. All through chat.
              </p>
            </div>

            {/* Steps — sequential reveal */}
            {steps.map((step, index) => (
              <div
                key={index}
                ref={stepReveals[index].ref}
                className={`bento-card md:col-span-1 flex flex-col gap-3 py-8 reveal ${stepReveals[index].isRevealed ? 'revealed' : ''} relative`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="card-glow" />
                {index !== steps.length - 1 && <div className="step-connector" />}
                <div className="flex items-center gap-3 mb-1 relative z-10">
                  <span className="font-headline text-2xl font-bold text-primary/30">{step.num}</span>
                  <div className="inline-flex p-2 rounded bg-muted text-foreground">
                    {step.icon}
                  </div>
                </div>
                <h3 className="font-headline text-sm font-semibold tracking-tight relative z-10">{step.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed relative z-10">{step.description}</p>
              </div>
            ))}

            {/* ══════════ TESTIMONIALS SECTION ══════════ */}
            <div
              id="about"
              ref={testimonialsHeadingReveal.ref}
              className={`md:col-span-2 lg:col-span-4 text-center pt-16 pb-2 section-reveal ${testimonialsHeadingReveal.isRevealed ? 'revealed' : ''}`}
            >
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">
                Early voices
              </p>
              <h2 className="font-headline text-xl sm:text-2xl md:text-3xl font-bold tracking-tight max-w-2xl mx-auto">
                What people are saying
              </h2>
              <p className="max-w-lg mx-auto text-muted-foreground text-sm mt-3 leading-relaxed">
                ZeroLM is in early development. Here is what early users and collaborators are excited about.
              </p>
            </div>

            {/* Testimonial cards — staggered fade-in */}
            {testimonials.map((t, index) => (
              <div
                key={index}
                ref={testimonialReveals[index].ref}
                className={`bento-card md:col-span-1 ${index === 0 ? 'lg:col-span-2' : 'lg:col-span-1'} flex flex-col gap-4 py-8 reveal ${testimonialReveals[index].isRevealed ? 'revealed' : ''}`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="card-glow" />
                <Quote className="h-5 w-5 text-primary/40 relative z-10" />
                <p className="text-sm text-foreground leading-relaxed italic testimonial-quote relative z-10 pl-3">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-auto pt-3 border-t border-border relative z-10">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}

            {/* ══════════ CTA / WAITLIST SECTION ══════════ */}
            <div
              ref={ctaReveal.ref}
              className={`bento-card bento-cta cta-animated-border md:col-span-2 lg:col-span-4 flex flex-col items-center justify-center text-center gap-5 py-16 reveal-scale ${ctaReveal.isRevealed ? 'revealed' : ''}`}
            >
              <h2 className="font-headline text-xl sm:text-2xl md:text-3xl font-bold tracking-tight max-w-lg gradient-text">
                Smarter AI starts here.
              </h2>
              <p className="max-w-md text-muted-foreground text-sm leading-relaxed">
                ZeroLM is coming soon. Join the waitlist and be among the first to experience AI that goes beyond the general model.
              </p>
              <form onSubmit={handleWaitlist} className="flex flex-col sm:flex-row gap-2 w-full max-w-sm">
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  className="h-10 text-sm flex-1 cta-input"
                  required
                />
                <Button type="submit" className="h-10 px-6 text-sm group">
                  Join the waitlist
                  <Send className="ml-2 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </form>
              <p className="text-[11px] text-muted-foreground/60">No spam. Early access updates only.</p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="w-full py-8 px-4 border-t relative">
          <div className="footer-glow" />
          <div className="container max-w-7xl mx-auto relative z-10">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex items-center gap-2">
                <Image src={logoSrc} alt="ZeroLM" width={20} height={20} className="rounded-sm" />
                <span className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} ZeroLM. All rights reserved.</span>
              </div>
              <nav className="flex gap-6 justify-center">
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                  Privacy
                </Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                  Terms
                </Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                  Contact
                </Link>
                <Link href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                  Research
                </Link>
              </nav>
            </div>
          </div>
        </footer>
      </div>

      {/* Scroll to Top */}
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="scroll-to-top"
        aria-label="Scroll to top"
      >
        <ArrowRight className="h-4 w-4 -rotate-90" />
      </button>

      {/* Sign Up Dialog */}
      <Dialog open={isSignupOpen} onOpenChange={setSignupOpen}>
        <DialogContent className="sm:max-w-md bg-background border-border">
          <DialogHeader className="text-center space-y-1.5">
            <DialogTitle className="font-headline text-xl font-semibold tracking-tight">Get Early Access</DialogTitle>
            <DialogDescription className="text-sm">
              Join ZeroLM and experience AI that goes beyond the general model.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            <Button variant="outline" className="w-full h-10 text-sm">
              <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.3 1.62-3.96 1.62-3.33 0-6.03-2.7-6.03-6.02s2.7-6.02 6.03-6.02c1.87 0 3.14.75 3.88 1.48l2.54-2.54C16.83 2.66 14.88 2 12.48 2 7.33 2 3.16 6.15 3.16 11.3s4.17 9.3 9.32 9.3c2.6 0 4.5-1.02 6.13-2.66 1.7-1.7 2.36-4.02 2.36-6.52v-.5H12.48z"></path></svg>
              Continue with Google
            </Button>
            <Button variant="outline" className="w-full h-10 text-sm">
              <Github className="mr-2 h-4 w-4" />
              Continue with GitHub
            </Button>
            <div className="relative my-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with email
                </span>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">Full Name</Label>
              <Input id="name" placeholder="John Doe" className="h-9 text-sm" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="email-signup" className="text-xs font-medium text-muted-foreground">Email Address</Label>
              <Input 
                id="email-signup" 
                type="email" 
                placeholder="john@example.com" 
                className="h-9 text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password-signup" className="text-xs font-medium text-muted-foreground">Password</Label>
              <Input 
                id="password-signup" 
                type="password" 
                placeholder="••••••••" 
                className="h-9 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <div className="text-xs text-destructive">{error}</div>
            )}
          </div>
          <DialogFooter className="flex-col gap-3">
            <form onSubmit={handleSignup} className="w-full">
              <Button type="submit" disabled={isLoading} className="w-full h-9 text-sm">
                {isLoading ? "Creating..." : "Create Account"}
            </Button>
            </form>
            <p className="text-center text-xs text-muted-foreground">
              Already have an account?{' '}
              <button onClick={handleSwitchToSignin} className="font-medium text-foreground hover:text-primary transition-colors">
                Sign In
              </button>
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Sign In Dialog */}
      <Dialog open={isSigninOpen} onOpenChange={setSigninOpen}>
        <DialogContent className="sm:max-w-md bg-background border-border">
          <DialogHeader className="text-center space-y-1.5">
            <DialogTitle className="font-headline text-xl font-semibold tracking-tight">Welcome Back</DialogTitle>
            <DialogDescription className="text-sm">
              Sign in to continue your ZeroLM experience.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            <Button variant="outline" className="w-full h-10 text-sm">
              <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.3 1.62-3.96 1.62-3.33 0-6.03-2.7-6.03-6.02s2.7-6.02 6.03-6.02c1.87 0 3.14.75 3.88 1.48l2.54-2.54C16.83 2.66 14.88 2 12.48 2 7.33 2 3.16 6.15 3.16 11.3s4.17 9.3 9.32 9.3c2.6 0 4.5-1.02 6.13-2.66 1.7-1.7 2.36-4.02 2.36-6.52v-.5H12.48z"></path></svg>
              Continue with Google
            </Button>
            <Button variant="outline" className="w-full h-10 text-sm">
              <Github className="mr-2 h-4 w-4" />
              Continue with GitHub
            </Button>
            <div className="relative my-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with email
                </span>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="email-signin" className="text-xs font-medium text-muted-foreground">Email Address</Label>
              <Input 
                id="email-signin" 
                type="email" 
                placeholder="john@example.com" 
                className="h-9 text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password-signin" className="text-xs font-medium text-muted-foreground">Password</Label>
              <Input 
                id="password-signin" 
                type="password" 
                placeholder="••••••••" 
                className="h-9 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <div className="text-xs text-destructive">{error}</div>
            )}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" />
                <span className="text-muted-foreground">Remember me</span>
              </label>
              <Link href="#" className="text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
          </div>
          <DialogFooter className="flex-col gap-3">
            <form onSubmit={handleSignin} className="w-full">
              <Button type="submit" disabled={isLoading} className="w-full h-9 text-sm">
                {isLoading ? "Signing in..." : "Sign In"}
            </Button>
            </form>
            <p className="text-center text-xs text-muted-foreground">
              Don't have an account?{' '}
              <button onClick={handleSwitchToSignup} className="font-medium text-foreground hover:text-primary transition-colors">
                Sign Up
              </button>
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}