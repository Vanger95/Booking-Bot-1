import React, { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight, CalendarCheck, Clock, CreditCard, BarChart3,
  Bell, Zap, CheckCircle, Star, Bot, MessageSquare, Shield,
  Users, TrendingUp, PhoneOff, FileSpreadsheet, XCircle,
  Scissors, Stethoscope, GraduationCap, Car, Briefcase,
  Dumbbell, Wrench, ChevronDown, ChevronUp,
} from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "Online bookings, 24/7",
    desc: "Your customers book at midnight, at the weekend, whenever suits them. No phone tag, no WhatsApp ping-pong.",
  },
  {
    icon: Bot,
    title: "AI booking assistant",
    desc: "An intelligent chat widget on your booking page answers questions, recommends services, and guides customers to the right appointment.",
  },
  {
    icon: CreditCard,
    title: "Deposit payments",
    desc: "Collect a deposit at the time of booking via Stripe. Reduce no-shows and protect your time without awkward conversations.",
  },
  {
    icon: Clock,
    title: "Smart availability",
    desc: "Set your hours per day. BooklyAI only offers slots you are genuinely free for, accounting for service duration automatically.",
  },
  {
    icon: BarChart3,
    title: "Dashboard at a glance",
    desc: "Revenue this month, today's schedule, pending confirmations — everything on one screen before the day begins.",
  },
  {
    icon: Bell,
    title: "Automatic notifications",
    desc: "Customers receive a confirmation email the moment they book. You get notified of every new booking straight away.",
  },
];

const INDUSTRIES = [
  { icon: Scissors, label: "Hair & beauty salons" },
  { icon: Stethoscope, label: "Clinics & therapists" },
  { icon: GraduationCap, label: "Tutors & teachers" },
  { icon: Briefcase, label: "Consultants & coaches" },
  { icon: Car, label: "Driving instructors" },
  { icon: Dumbbell, label: "Personal trainers" },
  { icon: Wrench, label: "Tradespeople & specialists" },
  { icon: Users, label: "Local service businesses" },
];

const PROBLEMS = [
  {
    icon: PhoneOff,
    title: "Phone calls eating your day",
    desc: "Every missed call is a missed booking. Every booking taken over the phone is five minutes you could spend with a client.",
  },
  {
    icon: FileSpreadsheet,
    title: "Spreadsheets and notebooks",
    desc: "Manual records are easy to lose, hard to search, and impossible to access when you are not at your desk.",
  },
  {
    icon: XCircle,
    title: "No-shows with no warning",
    desc: "Customers forget, change their minds, or simply do not show up — and you lose the slot with no way to recover it.",
  },
  {
    icon: TrendingUp,
    title: "No visibility of your business",
    desc: "You work all week but have no clear picture of revenue, busiest days, or which services are actually worth your time.",
  },
];

const PLANS = [
  {
    name: "Starter",
    price: "£19",
    period: "/month",
    desc: "Everything a solo operator needs to take bookings professionally from day one.",
    cta: "Get started",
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
  },
];

const TESTIMONIALS = [
  {
    name: "Priya Nair",
    role: "Owner, Petal Hair Studio, London",
    quote: "I used to spend 20 minutes a day on the phone taking bookings. Now it just happens. My evenings are my own again.",
    stars: 5,
  },
  {
    name: "James Holloway",
    role: "Director, Holloway Physiotherapy, Bristol",
    quote: "The deposit feature alone has halved my no-shows. Clients who have paid are far more likely to show up.",
    stars: 5,
  },
  {
    name: "Claire Whitmore",
    role: "Independent Driving Instructor, Manchester",
    quote: "My students book their own lessons. I just confirm and turn up. It has genuinely changed how I run my diary.",
    stars: 5,
  },
];

const FAQ_ITEMS = [
  {
    q: "Do my customers need an account to book?",
    a: "No. Customers book through your public booking page without creating an account or downloading anything.",
  },
  {
    q: "How does the deposit payment work?",
    a: "If you enable deposits on the Professional or Business plan, customers pay a deposit via Stripe at the time of booking. The booking is held as 'awaiting payment' until the payment clears.",
  },
  {
    q: "What is the AI booking assistant?",
    a: "It is a chat widget on your public booking page. Customers can ask questions like 'how long does a highlights appointment take?' or 'do you have anything on a Saturday morning?' — the AI responds using your business information and services.",
  },
  {
    q: "Can I change plan at any time?",
    a: "Yes. Upgrade or downgrade whenever you like. Upgrades take effect immediately; downgrades apply at the end of your billing period.",
  },
  {
    q: "Is there a contract or minimum term?",
    a: "No. All plans are monthly rolling with no minimum commitment. Cancel at any time.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major UK debit and credit cards via Stripe. All transactions are processed securely.",
  },
  {
    q: "How long does it take to set up?",
    a: "Most businesses are live and accepting bookings within 10 minutes. Create your profile, add your services, set your hours, and share your booking link.",
  },
  {
    q: "Is my data secure?",
    a: "Yes. All data is stored securely on UK-based servers. We use industry-standard encryption throughout and never sell your data or your customers' data.",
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

export default function LandingPage() {
  return (
    <div className="min-h-[100dvh] bg-white font-sans">

      {/* ── Nav ── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-8 cursor-pointer" />
          </Link>
          <nav className="hidden md:flex items-center gap-7">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#industries" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Who it's for</a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
          </nav>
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

      {/* ── 1. Hero ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/8 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-primary/20">
          <Zap className="h-3.5 w-3.5" />
          Built for UK small businesses
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-foreground tracking-tight leading-[1.1] max-w-3xl mx-auto">
          AI-powered booking software for UK small businesses
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Give your customers a professional booking page. Collect deposits. Let AI answer their questions. Run your diary without the admin.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
          <Link href="/sign-up">
            <span className="bg-primary text-primary-foreground text-base font-semibold px-8 py-3.5 rounded-xl hover:bg-primary/90 transition-colors cursor-pointer inline-flex items-center gap-2">
              Start your free trial
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            See pricing
          </a>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">14-day free trial. No credit card required.</p>

        {/* Dashboard mockup */}
        <div className="mt-16 relative max-w-4xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent rounded-2xl -z-10 blur-2xl" />
          <div className="bg-gradient-to-br from-primary/5 to-primary/8 rounded-2xl border border-primary/15 p-6 sm:p-8 shadow-xl">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label: "Today's bookings", value: "8" },
                { label: "This month revenue", value: "£2,340" },
                { label: "Confirmed", value: "24" },
                { label: "Pending", value: "3" },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-xl p-4 text-left shadow-sm border border-gray-100">
                  <p className="text-xs text-muted-foreground font-medium leading-tight">{s.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{s.value}</p>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">Today's appointments</span>
                <span className="text-xs text-muted-foreground">Tuesday, 13 May</span>
              </div>
              {[
                { time: "09:00", name: "Sarah Mitchell", service: "Haircut & Style", status: "confirmed" },
                { time: "10:30", name: "Tom Ashworth", service: "Colour & Highlights", status: "confirmed" },
                { time: "13:00", name: "Emma Clarke", service: "Bridal Package", status: "pending" },
              ].map((b) => (
                <div key={b.time} className="px-4 py-3 flex items-center justify-between border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground w-10 shrink-0">{b.time}</span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{b.name}</p>
                      <p className="text-xs text-muted-foreground">{b.service}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    b.status === "confirmed"
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                  }`}>
                    {b.status === "confirmed" ? "Confirmed" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Social proof bar ── */}
      <section className="border-y border-gray-100 bg-gray-50/60 py-5">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Used by salons, clinics, tutors, coaches, driving instructors, and local service businesses across the UK
          </p>
        </div>
      </section>

      {/* ── 2. Problem ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Running a booking-based business is hard work</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Most small business owners waste hours every week on admin that should be automatic.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROBLEMS.map((p) => (
            <div key={p.title} className="rounded-xl border border-gray-100 bg-gray-50/60 p-6">
              <div className="h-9 w-9 rounded-lg bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <p.icon className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-semibold text-foreground mb-2 text-sm">{p.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <p className="text-muted-foreground text-sm">
            BooklyAI fixes all of this — in one place, for a price that makes sense for a small business.
          </p>
        </div>
      </section>

      {/* ── 3. Features ── */}
      <section id="features" className="bg-gray-50/60 border-y border-gray-100 py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Everything you need. Nothing you don't.</h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              BooklyAI is built specifically for independent service businesses. No bloat, no complexity.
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

      {/* ── 4. AI assistant spotlight ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/8 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-5 border border-primary/20">
              <Bot className="h-3.5 w-3.5" />
              AI booking assistant
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
              Answer customer questions before they even pick up the phone
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              BooklyAI adds an intelligent chat widget to your public booking page. It knows your services, your pricing, and your availability — so it can answer questions instantly, at any hour, without any effort from you.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Answers questions about services, prices, and duration",
                "Recommends the right service based on what the customer describes",
                "Guides customers through the booking process step by step",
                "Available around the clock — no extra cost to you",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Mock chat widget */}
          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-1 shadow-lg">
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="bg-primary px-4 py-3 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">BooklyAI Assistant</p>
                  <p className="text-xs text-primary-foreground/70">Smith &amp; Co Hair Studio</p>
                </div>
              </div>
              <div className="p-4 space-y-3 min-h-[240px]">
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[80%]">
                    <p className="text-xs text-foreground">Hello! How can I help you today?</p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-primary rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[80%]">
                    <p className="text-xs text-primary-foreground">How long does a highlights appointment take?</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[80%]">
                    <p className="text-xs text-foreground">Our Colour &amp; Highlights service takes around 2 hours. It includes full colour or balayage with a toner finish. Would you like to book?</p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-primary rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[80%]">
                    <p className="text-xs text-primary-foreground">Yes, do you have anything this Saturday?</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[80%]">
                    <p className="text-xs text-foreground">I can check availability for you — select a date above and I'll show you the open slots for Saturday.</p>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-100 px-4 py-3 flex items-center gap-2">
                <input
                  className="flex-1 text-xs text-muted-foreground bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 outline-none"
                  placeholder="Ask a question..."
                  readOnly
                />
                <button className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                  <ArrowRight className="h-3.5 w-3.5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. Booking + payments spotlight ── */}
      <section className="bg-gray-50/60 border-y border-gray-100 py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Mock booking + payment flow */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden order-last lg:order-first">
              <div className="border-b border-gray-100 px-6 py-4">
                <div className="flex items-center gap-3 mb-1">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Scissors className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Haircut &amp; Style</p>
                    <p className="text-xs text-muted-foreground">60 min · £45.00</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-b border-gray-100">
                <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Your details</p>
                <div className="space-y-2">
                  {["Emma Clarke", "emma@example.co.uk", "07712 345 678"].map((v, i) => (
                    <div key={i} className="text-xs text-foreground bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">{v}</div>
                  ))}
                </div>
              </div>
              <div className="px-6 py-4 border-b border-gray-100 bg-amber-50/60">
                <div className="flex items-start gap-3">
                  <Shield className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-amber-800">Deposit required to secure your appointment</p>
                    <p className="text-xs text-amber-700 mt-0.5">A £10.00 deposit is taken now via Stripe. The remainder is due on the day.</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4">
                <button className="w-full bg-primary text-primary-foreground text-sm font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Pay deposit &amp; confirm booking
                </button>
                <p className="text-xs text-center text-muted-foreground mt-2">Secured by Stripe</p>
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 bg-primary/8 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-5 border border-primary/20">
                <CreditCard className="h-3.5 w-3.5" />
                Online bookings &amp; deposit payments
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
                Take bookings online and collect deposits upfront
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                BooklyAI gives your customers a clean, professional booking page they can use on any device. Require a deposit to secure the appointment and drastically reduce the no-shows that cost you money every week.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Three-step booking flow — service, date and time, customer details",
                  "Optional deposit collection via Stripe — you choose the amount",
                  "Automatic confirmation email sent to the customer immediately",
                  "Bookings appear in your dashboard the moment they are made",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Industries ── */}
      <section id="industries" className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Built for your type of business</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            BooklyAI works for any business where customers book time with you.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {INDUSTRIES.map((ind) => (
            <div
              key={ind.label}
              className="flex flex-col items-center justify-center gap-3 bg-white border border-gray-100 rounded-xl p-5 text-center shadow-sm hover:border-primary/30 hover:shadow-md transition-all"
            >
              <div className="h-11 w-11 rounded-xl bg-primary/8 text-primary flex items-center justify-center">
                <ind.icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-foreground leading-tight">{ind.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="bg-gray-50/60 border-y border-gray-100 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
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
        </div>
      </section>

      {/* ── 7. Pricing ── */}
      <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Simple, transparent pricing</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            No hidden fees. No long-term contracts. Cancel any time.
          </p>
        </div>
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
        <p className="mt-8 text-center text-sm text-muted-foreground">
          All plans include a 14-day free trial. No credit card required to start.
        </p>
      </section>

      {/* ── 8. FAQ ── */}
      <section id="faq" className="bg-gray-50/60 border-y border-gray-100 py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 text-center">Frequently asked questions</h2>
          <p className="text-sm text-muted-foreground text-center mb-10">Everything you need to know before getting started.</p>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 divide-y divide-gray-100">
            {FAQ_ITEMS.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 9. Call to action ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-primary rounded-2xl px-8 py-16 text-center shadow-xl shadow-primary/15">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to take back your time?</h2>
          <p className="mt-4 text-primary-foreground/80 max-w-lg mx-auto leading-relaxed">
            Join hundreds of UK small businesses using BooklyAI to manage their bookings, reduce no-shows, and grow without the admin.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
            <Link href="/sign-up">
              <span className="inline-flex items-center gap-2 bg-white text-primary text-base font-semibold px-8 py-3.5 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer shadow-sm">
                Start your free trial
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
          <p className="mt-4 text-xs text-primary-foreground/60">14-day free trial. No credit card required. Cancel any time.</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">Features</a>
              <a href="#industries" className="hover:text-foreground transition-colors">Who it's for</a>
              <Link href="/pricing"><span className="hover:text-foreground transition-colors cursor-pointer">Pricing</span></Link>
              <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
              <Link href="/sign-in"><span className="hover:text-foreground transition-colors cursor-pointer">Sign in</span></Link>
            </div>
            <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} BooklyAI Ltd</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
