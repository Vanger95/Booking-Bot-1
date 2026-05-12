import React from "react";
import { useParams, Link } from "wouter";
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function BookPaymentCancelPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <div className="min-h-[100dvh] bg-gray-50 font-sans flex flex-col">
      <header className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="max-w-2xl mx-auto">
          <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-8 py-10 text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-4">
                <XCircle className="h-8 w-8 text-amber-600" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">Payment cancelled</h1>
              <p className="text-muted-foreground mt-2 text-sm max-w-sm mx-auto">
                Your payment was not completed and your booking has not been confirmed. No charge has
                been made.
              </p>
            </div>

            <div className="px-6 sm:px-8 pb-8 space-y-3">
              {slug && (
                <>
                  <Link href={`/book/${slug}`}>
                    <span className="flex items-center justify-center gap-2 w-full text-sm font-semibold bg-primary text-primary-foreground rounded-xl py-3 hover:bg-primary/90 transition-colors cursor-pointer">
                      <RefreshCw className="h-4 w-4" />
                      Try again
                    </span>
                  </Link>
                  <Link href={`/book/${slug}`}>
                    <span className="flex items-center justify-center gap-2 w-full text-sm font-medium text-muted-foreground border border-border rounded-xl py-3 hover:bg-muted transition-colors cursor-pointer">
                      <ArrowLeft className="h-4 w-4" />
                      Back to booking page
                    </span>
                  </Link>
                </>
              )}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-8">
            Powered by{" "}
            <a href="/" className="text-primary hover:underline font-medium">
              BooklyAI
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
