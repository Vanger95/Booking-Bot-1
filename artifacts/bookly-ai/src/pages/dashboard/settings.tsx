import React, { useState, useEffect } from "react";
import { useGetMyBusiness, useUpdateBusiness, getGetMyBusinessQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Copy, CheckCircle, ExternalLink, Settings } from "lucide-react";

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

export default function DashboardSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: business, isLoading } = useGetMyBusiness();
  const updateBusiness = useUpdateBusiness();
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    name: "", slug: "", industry: "", email: "", phone: "",
    address: "", timezone: "Europe/London", description: "",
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
      });
    }
  }, [business]);

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateBusiness.mutateAsync({ data: form });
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

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-border shadow-sm p-6">
        <h2 className="text-base font-semibold text-foreground mb-5 flex items-center gap-2">
          <Settings className="h-4 w-4 text-muted-foreground" />
          Business profile
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Business name *</label>
            <input type="text" required value={form.name} onChange={e => set("name", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" data-testid="settings-name-input" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Booking URL slug *</label>
            <div className="flex items-center border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary">
              <span className="bg-muted px-3 py-2.5 text-sm text-muted-foreground border-r border-border whitespace-nowrap">/book/</span>
              <input type="text" required value={form.slug}
                onChange={e => set("slug", slugify(e.target.value))}
                className="flex-1 px-3 py-2.5 text-sm focus:outline-none" data-testid="settings-slug-input" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Industry</label>
            <select value={form.industry} onChange={e => set("industry", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white">
              <option value="">Select industry</option>
              {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Timezone</label>
            <select value={form.timezone} onChange={e => set("timezone", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white">
              {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email *</label>
            <input type="email" required value={form.email} onChange={e => set("email", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" data-testid="settings-email-input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
            <input type="tel" value={form.phone} onChange={e => set("phone", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Address</label>
            <input type="text" value={form.address} onChange={e => set("address", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" placeholder="14 High Street, London, EC1A 1BB" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-foreground mb-1.5">Description</label>
            <textarea rows={3} value={form.description} onChange={e => set("description", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              placeholder="Tell customers about your business..." />
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-border">
          <button type="submit" disabled={updateBusiness.isPending}
            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
            data-testid="save-settings-btn">
            {updateBusiness.isPending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
