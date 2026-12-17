import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsed = error.message;
    try {
      const json = JSON.parse(error.message);
      if (json && typeof json.error === 'string') {
        parsed = `${json.error} (${json.operationType || 'operation'} on ${json.path || 'record'})`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: parsed || 'An unexpected error occurred.' };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9EF] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5D5B8] rounded-xl p-8 space-y-4">
            <h1 className="font-display text-3xl font-bold text-[#641E16]">Something Interrupted This View</h1>
            <p className="text-sm text-[#4B3F36] leading-relaxed">{this.state.message}</p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2 text-sm font-semibold bg-[#D35400] text-white rounded-lg"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.href = '/';
                }}
                className="px-4 py-2 text-sm font-semibold border border-[#D4C3A8] text-[#641E16] rounded-lg"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
