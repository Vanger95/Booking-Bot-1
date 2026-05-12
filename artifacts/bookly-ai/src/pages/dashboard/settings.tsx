import React, { useState, useEffect } from "react";
import { useGetMyBusiness, useUpdateBusiness, getGetMyBusinessQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Copy, CheckCircle, ExternalLink, Settings, CreditCard, Info } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const TIMEZONES = [
  "Europe/London", "Europe/Dublin", "Europe/Paris", "Europe/Berlin",
  "Europe/Amsterdam", "America/New_York", "America/Los_Angeles",
  "America/Chicago", "Australia/Sydney",
];

const INDUSTRIES = [
  "Beauty & Personal Care", "Health & Wellness", "Fitness & Sports",
  "Medical & Dental", "Legal & Consulting", "Education & Tutoring",
  "Financial Services", "Home Services", "Photography", "Other",
];

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 50);
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        checked ? "bg-primary" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
          checked ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function DashboardSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: business, isLoading } = useGetMyBusiness();
  const updateBusiness = useUpdateBusiness();
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    name: "", slug: "", industry: "", email: "", phone: "",
    address: "", timezone: "Europe/London", description: "",
    paymentsEnabled: false,
    depositRequired: false,
    depositAmount: "",
  });

  useEffect(() => {
    if (business) {
      setForm({
        name: business.name ?? "",
        slug: business.slug ?? "",
        industry: business.industry ?? "",
        email: business.email ?? "",
        phone: business.phone ?? "",
        address: business.address ?? "",
        timezone: business.timezone ?? "Europe/London",
        description: business.description ?? "",
        paymentsEnabled: (business as any).paymentsEnabled ?? false,
        depositRequired: (business as any).depositRequired ?? false,
        depositAmount: (business as any).depositAmount ?? "",
      });
    }
  }, [business]);

  function setField(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateBusiness.mutateAsync({ data: form as any });
      qc.invalidateQueries({ queryKey: getGetMyBusinessQueryKey() });
      toast({ title: "Settings saved" });
    } catch {
      toast({ title: "Error", description: "Failed to save settings", variant: "destructive" });
    }
  }

  function copyBookingUrl() {
    const url = `${window.location.origin}${basePath}/book/${form.slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied to clipboard" });
    });
  }

  if (isLoading) return (
    <div className="space-y-4">
      <div className="h-8 w-40 bg-muted rounded animate-pulse" />
      <div className="h-64 bg-white border border-border rounded-xl animate-pulse" />
    </div>
  );

  const bookingUrl = `${window.location.origin}${basePath}/book/${form.slug}`;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your business profile and booking page settings.</p>
      </div>

      {/* Booking link card */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 mb-6">
        <p className="text-sm font-semibold text-foreground mb-1">Your booking page</p>
        <p className="text-xs text-muted-foreground mb-3">Share this link with customers so they can book appointments.</p>
        <div className="flex items-center gap-2">
          <code className="flex-1 bg-white border border-border rounded-lg px-3 py-2 text-xs text-foreground font-mono overflow-x-auto whitespace-nowrap">
            {bookingUrl}
          </code>
          <button
            type="button"
            onClick={copyBookingUrl}
            className="shrink-0 flex items-center gap-1.5 bg-white border border-border text-foreground text-xs font-medium px-3 py-2 rounded-lg hover:bg-muted transition-colors"
            data-testid="copy-booking-url-btn"
          >
            {copied ? <CheckCircle className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium px-3 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            data-testid="open-booking-page-btn"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business profile */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h2 className="text-base font-semibold text-foreground mb-5 flex items-center gap-2">
            <Settings className="h-4 w-4 text-muted-foreground" />
            Business profile
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Business name *</label>
              <input type="text" required value={form.name} onChange={(e) => setField("name", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" data-testid="settings-name-input" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Booking URL slug *</label>
              <div className="flex items-center border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary">
                <span className="bg-muted px-3 py-2.5 text-sm text-muted-foreground border-r border-border whitespace-nowrap">/book/</span>
                <input type="text" required value={form.slug}
                  onChange={(e) => setField("slug", slugify(e.target.value))}
                  className="flex-1 px-3 py-2.5 text-sm focus:outline-none" data-testid="settings-slug-input" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Industry</label>
              <select value={form.industry} onChange={(e) => setField("industry", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white">
                <option value="">Select industry</option>
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Timezone</label>
              <select value={form.timezone} onChange={(e) => setField("timezone", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white">
                {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Email *</label>
              <input type="email" required value={form.email} onChange={(e) => setField("email", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" data-testid="settings-email-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => setField("phone", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Address</label>
              <input type="text" value={form.address} onChange={(e) => setField("address", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" placeholder="14 High Street, London, EC1A 1BB" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setField("description", e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                placeholder="Tell customers about your business..." />
            </div>
          </div>
        </div>

        {/* Payment settings */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h2 className="text-base font-semibold text-foreground mb-1 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            Payment settings
          </h2>
          <p className="text-xs text-muted-foreground mb-5">
            Collect deposits from customers at the time of booking using Stripe.
          </p>

          <div className="space-y-5">
            {/* Enable payments toggle */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Accept deposits</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  When enabled, you can require customers to pay a deposit before their booking is confirmed.
                </p>
              </div>
              <Toggle checked={form.paymentsEnabled} onChange={(v) => setField("paymentsEnabled", v)} />
            </div>

            {form.paymentsEnabled && (
              <>
                <div className="border-t border-border pt-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Require deposit to confirm</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Bookings stay as "awaiting payment" until the customer completes checkout.
                    </p>
                  </div>
                  <Toggle checked={form.depositRequired} onChange={(v) => setField("depositRequired", v)} />
                </div>

                {form.depositRequired && (
                  <div className="pt-1">
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Deposit amount
                    </label>
                    <div className="flex items-center border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary w-48">
                      <span className="bg-muted px-3 py-2.5 text-sm text-muted-foreground border-r border-border">£</span>
                      <input
                        type="number"
                        min="0.50"
                        step="0.50"
                        value={form.depositAmount}
                        onChange={(e) => setField("depositAmount", e.target.value)}
                        className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
                        placeholder="25.00"
                        data-testid="deposit-amount-input"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">Minimum £0.50 (Stripe requirement)</p>
                  </div>
                )}

                <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-lg p-3 mt-1">
                  <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    Requires <code className="font-mono">STRIPE_SECRET_KEY</code> and{" "}
                    <code className="font-mono">STRIPE_WEBHOOK_SECRET</code> to be configured in your environment secrets.
                    Configure your webhook at{" "}
                    <span className="font-medium">dashboard.stripe.com → Webhooks</span> pointing to{" "}
                    <code className="font-mono">/api/stripe/webhook</code>.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updateBusiness.isPending}
            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
            data-testid="save-settings-btn"
          >
            {updateBusiness.isPending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
