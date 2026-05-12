import React from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="min-h-[100dvh] bg-gray-50 flex flex-col">
          <header className="bg-white border-b border-gray-100 py-4 px-4">
            <div className="max-w-2xl mx-auto">
              <a href="/">
                <img src={`${basePath}/logo.svg`} alt="BooklyAI" className="h-7" />
              </a>
            </div>
          </header>
          <div className="flex-1 flex items-center justify-center px-4 py-16">
            <div className="text-center max-w-sm">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-amber-50 mb-6">
                <AlertTriangle className="h-8 w-8 text-amber-500" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-3">Something went wrong</h1>
              <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                An unexpected error occurred. Try refreshing the page, or go back to the homepage.
              </p>
              {this.state.error && process.env.NODE_ENV === "development" && (
                <pre className="text-left text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-6 overflow-auto max-h-40">
                  {this.state.error.message}
                </pre>
              )}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh page
                </button>
                <a
                  href="/"
                  className="inline-flex items-center gap-2 border border-border text-foreground text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-muted transition-colors"
                >
                  Back to homepage
                </a>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
