import React from "react";
import { Link } from "wouter";
import { CalendarCheck, Clock, Users, BarChart3, Shield, Zap, CheckCircle, Star, ArrowRight, Calendar } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "Online booking, always open",
    desc: "Customers book appointments 24/7 without calling you. Your schedule fills itself.",
  },
  {
    icon: Clock,
    title: "Smart availability",
    desc: "Set your working hours per day. BooklyAI only shows slots you're actually available for.",
  },
  {
    icon: Users,
    title: "Customer management",
    desc: "Every booking captures name, email, phone, and notes. Your client records build themselves.",
  },
  {
    icon: BarChart3,
    title: "Dashboard at a glance",
    desc: "See today's appointments, pending requests, and business stats without digging through spreadsheets.",
  },
  {
    icon: Shield,
    title: "Confirmation & status",
    desc: "Confirm, complete, or cancel bookings with one click. Customers always know where they stand.",
  },
  {
    icon: Zap,
    title: "Ready in minutes",
    desc: "Create your business profile, add your services, set your hours. Done. Share your link.",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya Nair",
    role: "Owner, Petal Beauty Studio",
    quote: "I used to spend 20 minutes a day on the phone taking bookings. Now it just happens.",
    stars: 5,
  },
  {
    name: "James Holloway",
    role: "Director, Holloway Physio",
    quote: "The dashboard gives me everything I need to see before the day starts. Clean and simple.",
    stars: 5,
  },
  {
    name: "Claire Wu",
    role: "Freelance Photographer",
    quote: "My clients love the booking page. It looks professional and takes 30 seconds to use.",
    stars: 5,
  },
];

const HOW_IT_WORKS = [
  { step: "1", title: "Create your profile", desc: "Set up your business in under 5 minutes. Add your services, pricing, and working hours." },
  { step: "2", title: "Share your booking link", desc: "Get a unique URL for your business. Put it in your bio, email signature, or website." },
  { step: "3", title: "Customers book themselves", desc: "They pick a service, choose a time, fill in their details, and submit. You get notified." },
];

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] bg-white font-sans">
      {/* Nav */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-8 cursor-pointer" />
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/pricing">
              <span className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Pricing</span>
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <span className="text-sm font-medium text-foreground hover:text-primary transition-colors cursor-pointer" data-testid="sign-in-link">Sign in</span>
            </Link>
            <Link href="/sign-up">
              <span className="bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors cursor-pointer" data-testid="get-started-hero-btn">
                Get started free
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/8 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-primary/20">
          <Zap className="h-3.5 w-3.5" />
          Built for UK small businesses
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-foreground tracking-tight leading-[1.1] max-w-3xl mx-auto">
          Appointments that book themselves
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          BooklyAI gives independent businesses a professional booking page, smart availability management, and a clean dashboard — without the complexity.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
          <Link href="/sign-up">
            <span className="bg-primary text-primary-foreground text-base font-semibold px-8 py-3.5 rounded-xl hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-2" data-testid="hero-cta-btn">
              Start for free
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/pricing">
            <span className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              See pricing
            </span>
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">No credit card required. Free plan available.</p>

        {/* Hero visual */}
        <div className="mt-16 relative max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl border border-primary/15 p-8 shadow-xl">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Today's bookings", value: "8", sub: "2 pending confirmation" },
                { label: "This week", value: "34", sub: "vs 28 last week" },
                { label: "Services active", value: "6", sub: "across 1 location" },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-xl p-5 text-left shadow-sm border border-gray-100">
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social proof bar */}
      <section className="border-y border-gray-100 bg-gray-50/50 py-6">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Trusted by independent businesses in salons, clinics, studios, and consultancies across the UK
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Up and running in minutes</h2>
          <p className="mt-3 text-muted-foreground">Three steps from signup to accepting your first booking.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary text-primary-foreground text-lg font-bold mb-4">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50/60 border-y border-gray-100 py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Everything you need, nothing you don't</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              BooklyAI focuses on what independent businesses actually use every day.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">What our customers say</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="border border-gray-100 rounded-xl p-6 shadow-sm bg-white">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.stars }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-sm text-foreground leading-relaxed mb-4">"{t.quote}"</p>
              <div>
                <p className="text-sm font-semibold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-20 mx-4 sm:mx-6 lg:mx-auto max-w-5xl rounded-2xl mb-20">
        <div className="text-center px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to take back your time?</h2>
          <p className="mt-3 text-primary-foreground/80 max-w-lg mx-auto">
            Start with the free plan. No credit card, no commitment. Upgrade when you're ready.
          </p>
          <Link href="/sign-up">
            <span className="mt-8 inline-flex items-center gap-2 bg-white text-primary text-base font-semibold px-8 py-3.5 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
              Get started free
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/pricing"><span className="hover:text-foreground transition-colors cursor-pointer">Pricing</span></Link>
            <Link href="/sign-in"><span className="hover:text-foreground transition-colors cursor-pointer">Sign in</span></Link>
          </div>
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} BooklyAI</p>
        </div>
      </footer>
    </div>
  );
}
