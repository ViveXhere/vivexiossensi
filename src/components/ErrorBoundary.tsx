import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsedMessage = error.message || 'An unexpected error occurred.';
    try {
      const json = JSON.parse(error.message);
      if (json && typeof json.error === 'string') {
        parsedMessage = `${json.error} (${json.operationType ?? 'operation'} on ${json.path ?? 'database'})`;
      }
    } catch {
      // Keep raw error message
    }
    return { hasError: true, message: parsedMessage };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#222222] rounded-xl p-6 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-[#C40C14]">
              Application Error
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              Something interrupted the session
            </h1>
            <p className="text-sm text-zinc-400 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] rounded-lg bg-[#C40C14] hover:bg-[#A30910] text-white text-sm font-semibold transition-colors"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
