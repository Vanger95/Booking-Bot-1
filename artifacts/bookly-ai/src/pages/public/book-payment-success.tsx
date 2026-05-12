import React from "react";
import { useParams, Link } from "wouter";
import { CheckCircle, ArrowRight, CreditCard } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function BookPaymentSuccessPage() {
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
            <div className="bg-primary px-8 py-10 text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/20 mb-4">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">Payment confirmed</h1>
              <p className="text-primary-foreground/80 mt-2 text-sm max-w-sm mx-auto">
                Your deposit has been received and your appointment is now confirmed.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Deposit paid</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    A confirmation email has been sent to you with your booking details.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <p className="text-sm text-muted-foreground text-center mb-4">
                  Need to cancel or reschedule? Contact the business directly.
                </p>
                {slug && (
                  <Link href={`/book/${slug}`}>
                    <span className="flex items-center justify-center gap-2 w-full text-sm font-semibold text-primary border border-primary/30 rounded-xl py-3 hover:bg-primary/5 transition-colors cursor-pointer">
                      <ArrowRight className="h-4 w-4" />
                      Book another appointment
                    </span>
                  </Link>
                )}
              </div>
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
