import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level React crash boundary so an unexpected rendering error in any view
 * degrades gracefully instead of blank-screening the entire portfolio.
 * Never prints stack traces or sensitive diagnostics to visitors.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log concise summary without leaking user inputs
    console.error(
      `[app-boundary] Unhandled UI error: ${error.name} (${info.componentStack ? 'caught' : 'no-stack'})`
    );
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  private handleHome = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="min-h-screen bg-deep-black text-dark-on-surface flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full rounded-2xl bg-dark-surface-container border border-dark-border p-8 flex flex-col gap-5 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-burnt-orange/15 border border-burnt-orange/50 flex items-center justify-center text-burnt-orange">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-burnt-orange font-bold">
              Recovery Mode
            </span>
            <h1 className="font-headline text-4xl uppercase text-soft-white">
              Something Went Wrong.
            </h1>
            <p className="font-body text-sm text-dark-on-surface-variant leading-relaxed">
              An unexpected display issue occurred. Your session is safe — reload
              the page or return to the homepage to continue browsing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burnt-orange text-on-burnt-orange font-body text-xs font-bold uppercase tracking-wider hover:bg-bright-orange transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Page</span>
            </button>
            <button
              type="button"
              onClick={this.handleHome}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-dark-border text-dark-on-surface font-body text-xs font-bold uppercase tracking-wider hover:border-burnt-orange transition-colors"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </main>
    );
  }
}
