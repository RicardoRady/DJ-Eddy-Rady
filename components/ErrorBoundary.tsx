'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0F0F11] border border-[#27272A] p-8 space-y-5">
            <div className="flex items-center gap-3 text-white">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-lg font-bold tracking-tight">Something went wrong</h2>
            </div>
            <p className="text-sm font-light text-zinc-400 leading-relaxed">
              We hit an unexpected issue while loading this section. You can safely reset the view
              below.
            </p>
            {this.state.errorMessage && (
              <p className="text-xs text-zinc-500 border border-[#27272A] bg-[#050505] p-3 break-words">
                {this.state.errorMessage.slice(0, 220)}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 bg-white text-[#050505] px-5 py-2.5 text-xs font-bold tracking-wide hover:bg-zinc-200 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reload View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
