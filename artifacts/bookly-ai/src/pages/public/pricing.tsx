import React, { useState } from "react";
import { Link } from "wouter";
import { CheckCircle, ArrowRight, Bot, CreditCard, BarChart3, Bell, ChevronDown, ChevronUp } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const PLANS = [
  {
    name: "Starter",
    price: "£19",
    period: "/month",
    desc: "Everything a solo operator needs to take bookings professionally from day one.",
    cta: "Start free trial",
    ctaHref: "/sign-up",
    featured: false,
    features: [
      "1 business profile",
      "Up to 5 services",
      "Public booking page",
      "100 bookings per month",
      "Availability management",
      "Email notifications",
      "Booking confirmation emails",
    ],
    notIncluded: [
      "AI booking assistant",
      "Deposit payments",
      "Analytics & reporting",
    ],
  },
  {
    name: "Professional",
    price: "£49",
    period: "/month",
    desc: "For growing businesses that need AI, payments, and unlimited capacity.",
    cta: "Start free trial",
    ctaHref: "/sign-up",
    featured: true,
    features: [
      "1 business profile",
      "Unlimited services",
      "Public booking page",
      "Unlimited bookings",
      "AI booking assistant",
      "Deposit payments via Stripe",
      "Advanced availability",
      "Email notifications",
      "Booking reminders",
      "Priority support",
    ],
    notIncluded: [],
  },
  {
    name: "Business",
    price: "£99",
    period: "/month",
    desc: "For established businesses that need multiple locations, analytics, and a dedicated account manager.",
    cta: "Contact us",
    ctaHref: "/sign-up",
    featured: false,
    features: [
      "Multiple business profiles",
      "Unlimited services",
      "Unlimited bookings",
      "AI booking assistant",
      "Deposit payments via Stripe",
      "Analytics & revenue reporting",
      "Email & SMS notifications",
      "Booking reminders",
      "Custom domain support",
      "Dedicated account manager",
    ],
    notIncluded: [],
  },
];

const COMPARE_ROWS = [
  { feature: "Business profiles", starter: "1", pro: "1", business: "Multiple" },
  { feature: "Services", starter: "Up to 5", pro: "Unlimited", business: "Unlimited" },
  { feature: "Bookings per month", starter: "100", pro: "Unlimited", business: "Unlimited" },
  { feature: "Public booking page", starter: true, pro: true, business: true },
  { feature: "Availability management", starter: true, pro: true, business: true },
  { feature: "Email notifications", starter: true, pro: true, business: true },
  { feature: "Booking reminders", starter: false, pro: true, business: true },
  { feature: "AI booking assistant", starter: false, pro: true, business: true },
  { feature: "Deposit payments (Stripe)", starter: false, pro: true, business: true },
  { feature: "Analytics & revenue reporting", starter: false, pro: false, business: true },
  { feature: "SMS notifications", starter: false, pro: false, business: true },
  { feature: "Custom domain support", starter: false, pro: false, business: true },
  { feature: "Dedicated account manager", starter: false, pro: false, business: true },
];

const FAQ_ITEMS = [
  {
    q: "Is there a free trial?",
    a: "Yes — all plans include a 14-day free trial. No credit card required to start.",
  },
  {
    q: "Can I upgrade or downgrade at any time?",
    a: "Yes. Upgrades take effect immediately. Downgrades apply at the end of your current billing period.",
  },
  {
    q: "Is there a minimum contract?",
    a: "No. All plans are billed monthly with no minimum commitment. Cancel any time from your account settings.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major UK debit and credit cards via Stripe.",
  },
  {
    q: "Do my customers need to create an account to book?",
    a: "No. Customers book through your public booking page without signing up for anything.",
  },
  {
    q: "How does the deposit payment work?",
    a: "On the Professional and Business plans, you can require customers to pay a deposit via Stripe when they book. You set the deposit amount per service. Once the payment clears, the booking is confirmed automatically.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-200 last:border-0">
      <button
        className="w-full flex items-start justify-between gap-4 py-5 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="text-sm font-semibold text-foreground">{q}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
        )}
      </button>
      {open && (
        <p className="text-sm text-muted-foreground leading-relaxed pb-5">{a}</p>
      )}
    </div>
  );
}

function Check({ on }: { on: boolean | string }) {
  if (typeof on === "string") return <span className="text-sm text-foreground font-medium">{on}</span>;
  if (on) return <CheckCircle className="h-4 w-4 text-primary mx-auto" />;
  return <span className="text-muted-foreground/40 mx-auto block text-center">—</span>;
}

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
                Start free trial
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">Simple, transparent pricing</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          No hidden fees. No long-term contracts. Cancel any time.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">All plans include a 14-day free trial — no credit card required.</p>
      </section>

      {/* Plans */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-8 relative ${
                plan.featured
                  ? "border-primary bg-primary shadow-xl shadow-primary/15 text-primary-foreground"
                  : "border-gray-200 bg-white shadow-sm"
              }`}
            >
              {plan.featured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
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
                  <span className={`text-sm ${plan.featured ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{plan.period}</span>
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

      {/* Feature highlights */}
      <section className="bg-gray-50 border-y border-gray-100 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-xl font-bold text-foreground mb-8 text-center">What's included across all plans</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: Bot, title: "AI booking assistant", desc: "On Professional and Business plans — answer customer questions and guide them to the right service, automatically." },
              { icon: CreditCard, title: "Stripe deposit payments", desc: "On Professional and Business plans — collect a deposit at the time of booking to secure the appointment and reduce no-shows." },
              { icon: BarChart3, title: "Real-time dashboard", desc: "Revenue, bookings, and upcoming appointments — all visible the moment you sign in, on every plan." },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Compare plans</h2>
        <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-1/2">Feature</th>
                {["Starter", "Professional", "Business"].map((p) => (
                  <th key={p} className="text-center px-3 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row, i) => (
                <tr key={row.feature} className={`border-b border-gray-100 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/40"}`}>
                  <td className="px-5 py-3 text-sm text-foreground font-medium">{row.feature}</td>
                  <td className="px-3 py-3 text-center"><Check on={row.starter} /></td>
                  <td className="px-3 py-3 text-center"><Check on={row.pro} /></td>
                  <td className="px-3 py-3 text-center"><Check on={row.business} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 border-t border-gray-100 py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-foreground mb-2 text-center">Frequently asked questions</h2>
          <p className="text-sm text-muted-foreground text-center mb-10">Still have questions? <a href="mailto:hello@booklyai.co.uk" className="text-primary hover:underline">Get in touch</a>.</p>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 divide-y divide-gray-100">
            {FAQ_ITEMS.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-primary rounded-2xl px-8 py-14 text-center shadow-xl shadow-primary/15">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Try BooklyAI free for 14 days</h2>
          <p className="mt-3 text-primary-foreground/80 max-w-md mx-auto text-sm leading-relaxed">
            No credit card required. Set up your booking page in under 10 minutes.
          </p>
          <Link href="/sign-up">
            <span className="mt-6 inline-flex items-center gap-2 bg-white text-primary text-sm font-semibold px-7 py-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer shadow-sm">
              Start your free trial
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7 cursor-pointer" />
          </Link>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/"><span className="hover:text-foreground transition-colors cursor-pointer">Home</span></Link>
            <Link href="/sign-in"><span className="hover:text-foreground transition-colors cursor-pointer">Sign in</span></Link>
          </div>
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} BooklyAI Ltd</p>
        </div>
      </footer>
    </div>
  );
}
