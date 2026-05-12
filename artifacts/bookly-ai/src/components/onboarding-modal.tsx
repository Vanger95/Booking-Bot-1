import React, { useState } from "react";
import { useLocation } from "wouter";
import { useCreateBusiness } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const TIMEZONES = [
  "Europe/London",
  "Europe/Dublin",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Amsterdam",
  "America/New_York",
  "America/Los_Angeles",
  "America/Chicago",
  "Australia/Sydney",
];

const INDUSTRIES = [
  "Beauty & Personal Care",
  "Health & Wellness",
  "Fitness & Sports",
  "Medical & Dental",
  "Legal & Consulting",
  "Education & Tutoring",
  "Financial Services",
  "Home Services",
  "Photography",
  "Other",
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);
}

export default function OnboardingModal() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createBusiness = useCreateBusiness();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    industry: "",
    email: "",
    phone: "",
    address: "",
    timezone: "Europe/London",
    description: "",
  });
  const [slugTouched, setSlugTouched] = useState(false);

  function set(field: string, value: string) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "name" && !slugTouched) {
        next.slug = slugify(value);
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.slug || !form.email) return;
    try {
      await createBusiness.mutateAsync({ data: form });
      toast({ title: "Business created", description: "Welcome to BooklyAI!" });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message ?? "Failed to create business",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-primary px-8 py-6">
          <h1 className="text-2xl font-bold text-white">Set up your business</h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">
            Tell us about your business so customers can find and book you.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Business name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Smith & Co Hair Studio"
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                data-testid="business-name-input"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Booking URL slug *</label>
              <div className="flex items-center border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary transition-colors">
                <span className="bg-muted px-3 py-2.5 text-sm text-muted-foreground border-r border-border whitespace-nowrap">
                  bookly.app/book/
                </span>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }}
                  placeholder="your-business"
                  className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
                  data-testid="business-slug-input"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Industry</label>
              <select
                value={form.industry}
                onChange={(e) => set("industry", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white transition-colors"
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Timezone</label>
              <select
                value={form.timezone}
                onChange={(e) => set("timezone", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white transition-colors"
              >
                {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="hello@yourbusiness.com"
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="07700 900123"
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              />
            </div>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={createBusiness.isPending}
              className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
              data-testid="create-business-btn"
            >
              {createBusiness.isPending ? "Creating..." : "Create business"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
