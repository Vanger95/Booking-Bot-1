import React from "react";
import { Link } from "wouter";
import { CheckCircle, ArrowRight, Zap } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    desc: "For solo operators just getting started with online bookings.",
    cta: "Get started free",
    ctaHref: "/sign-up",
    featured: false,
    features: [
      "1 business profile",
      "Up to 3 services",
      "Public booking page",
      "50 bookings per month",
      "Basic availability settings",
      "Email notifications",
    ],
  },
  {
    name: "Pro",
    price: "£12",
    period: "/month",
    desc: "For growing businesses that need more capacity and customisation.",
    cta: "Start free trial",
    ctaHref: "/sign-up",
    featured: true,
    features: [
      "1 business profile",
      "Unlimited services",
      "Public booking page",
      "Unlimited bookings",
      "Advanced availability",
      "Email notifications",
      "Booking reminders",
      "Custom business description",
      "Priority support",
    ],
  },
  {
    name: "Business",
    price: "£35",
    period: "/month",
    desc: "For established businesses that need team support and analytics.",
    cta: "Contact us",
    ctaHref: "/sign-up",
    featured: false,
    features: [
      "Multiple business profiles",
      "Unlimited services",
      "Public booking pages",
      "Unlimited bookings",
      "Advanced availability",
      "Email & SMS notifications",
      "Booking reminders",
      "Analytics & reporting",
      "Custom domain support",
      "Dedicated account manager",
    ],
  },
];

const FAQ = [
  {
    q: "Can I upgrade or downgrade at any time?",
    a: "Yes, you can change your plan at any time. Upgrades take effect immediately; downgrades at the end of your billing period.",
  },
  {
    q: "Is there a free trial for Pro?",
    a: "Yes — Pro comes with a 14-day free trial. No credit card required to start.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major UK debit and credit cards via Stripe.",
  },
  {
    q: "Do my customers need to create an account to book?",
    a: "No. Customers book through your public booking page without signing up for anything.",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-[100dvh] bg-white font-sans">
      {/* Nav */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-8 cursor-pointer" />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <span className="text-sm font-medium text-foreground hover:text-primary transition-colors cursor-pointer">Sign in</span>
            </Link>
            <Link href="/sign-up">
              <span className="bg-primary text-primary-foreground text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors cursor-pointer">
                Get started
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">Simple, transparent pricing</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Start free, grow on Pro. No hidden fees, no long-term contracts.
        </p>
      </section>

      {/* Plans */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-8 relative ${
                plan.featured
                  ? "border-primary bg-primary shadow-xl shadow-primary/10 text-primary-foreground"
                  : "border-gray-200 bg-white shadow-sm"
              }`}
            >
              {plan.featured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
                    Most popular
                  </span>
                </div>
              )}
              <div className="mb-6">
                <h3 className={`text-sm font-semibold uppercase tracking-wider mb-2 ${plan.featured ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  {plan.period && <span className={`text-sm ${plan.featured ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{plan.period}</span>}
                </div>
                <p className={`mt-2 text-sm leading-relaxed ${plan.featured ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  {plan.desc}
                </p>
              </div>
              <Link href={plan.ctaHref}>
                <span
                  className={`block text-center text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer mb-8 ${
                    plan.featured
                      ? "bg-white text-primary hover:bg-gray-50"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                  data-testid={`plan-cta-${plan.name.toLowerCase()}`}
                >
                  {plan.cta}
                </span>
              </Link>
              <ul className="space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle className={`h-4 w-4 mt-0.5 shrink-0 ${plan.featured ? "text-primary-foreground/80" : "text-primary"}`} />
                    <span className={plan.featured ? "text-primary-foreground/90" : "text-foreground"}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 border-t border-gray-100 py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-foreground mb-10 text-center">Frequently asked questions</h2>
          <div className="space-y-6">
            {FAQ.map((item) => (
              <div key={item.q} className="border-b border-gray-200 pb-6 last:border-0">
                <h3 className="text-sm font-semibold text-foreground mb-2">{item.q}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7 cursor-pointer" />
          </Link>
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} BooklyAI</p>
        </div>
      </footer>
    </div>
  );
}
