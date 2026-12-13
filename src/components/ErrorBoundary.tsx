import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function extractReadableErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? 'Unexpected application error.');
  try {
    const parsed = JSON.parse(raw) as { error?: string; path?: string; operationType?: string };
    if (parsed && typeof parsed === 'object' && parsed.error) {
      return parsed.path
        ? `${parsed.error} (${parsed.operationType ?? 'operation'} on ${parsed.path})`
        : parsed.error;
    }
  } catch {
    // Plain error message
  }
  return raw || 'An unexpected error occurred while rendering this page.';
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: extractReadableErrorMessage(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info.componentStack);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  private handleReturnHome = () => {
    this.setState({ hasError: false, message: '' });
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-16 text-[#1E242B]">
        <div className="w-full max-w-lg rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
            Inkiito Manoh Senior School
          </p>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
            Something went wrong loading this view
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4E5968]">
            Please reload the page to refresh the latest school content. If this occurred after a
            recent update, reloading clears any cached module state.
          </p>
          {this.state.message && (
            <p className="mt-4 rounded border border-[#E4DFD5] bg-[#FAF8F5] px-3.5 py-2.5 font-mono text-xs break-words text-[#7D1D25]">
              {this.state.message}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#0E233F] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#17365E]"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={this.handleReturnHome}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#D4CEC2] bg-white px-5 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#FAF8F5]"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }
}
