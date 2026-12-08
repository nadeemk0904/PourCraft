import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error) {
    console.error('PourCraft ErrorBoundary caught:', error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#f5f0e6] dark:bg-[#14171f] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#1d222e] border border-stone-200 dark:border-slate-700 p-6 shadow-xl text-center">
            <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
              Something spilled in the workshop
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
              Your local progress is safely saved. Reload to return to your bottles.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors"
            >
              Reload PourCraft
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
