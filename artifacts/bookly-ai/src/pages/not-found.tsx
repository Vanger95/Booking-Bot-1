import React from "react";
import { Link } from "wouter";
import { ArrowLeft, SearchX } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="max-w-2xl mx-auto">
          <Link href="/">
            <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7 cursor-pointer" />
          </Link>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-sm">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 mb-6">
            <SearchX className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">404 — Page not found</p>
          <h1 className="text-2xl font-bold text-foreground mb-3">
            We couldn't find that page
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            The page you're looking for doesn't exist or may have been moved. Check the URL or head back to the homepage.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/">
              <span className="inline-flex items-center gap-2 bg-primary text-primary-foreground text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors cursor-pointer">
                <ArrowLeft className="h-4 w-4" />
                Back to homepage
              </span>
            </Link>
            <Link href="/dashboard">
              <span className="inline-flex items-center gap-2 border border-border text-foreground text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                Go to dashboard
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
