import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

function parseFriendlyMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
    if (parsed.error && parsed.error.includes('Quota exceeded')) {
      return 'Cloud sync quota reached for today. Your local safety features remain active and quota resets at midnight Pacific.';
    }
    if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
      return 'Cloud sync could not verify permission for this action. Verify your email sign-in or reload the page.';
    }
    if (parsed.error) return parsed.error;
  } catch {
    // Plain error message
  }
  return raw || 'An unexpected application error occurred.';
}

export class FirestoreErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: parseFriendlyMessage(error.message),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#121316] p-6 text-[#E1E4E8]">
          <div className="w-full max-w-md space-y-4 rounded-xl border border-[#2A2E37] bg-[#16181D] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#DC2626]/15 text-[#EF4444]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-white">Something went wrong</h1>
                <p className="text-xs text-[#9AA1AD]">SAKHI 2.0 Safety Console</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#C8CDD4]">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
