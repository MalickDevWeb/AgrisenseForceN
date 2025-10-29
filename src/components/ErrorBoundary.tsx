import React from "react";

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export default class ErrorBoundary extends React.Component<{ children?: React.ReactNode }, State> {
  constructor(props: { children?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to console and optionally send to a monitoring endpoint
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 m-6 rounded-lg bg-red-50 text-red-900">
          <h2 className="text-lg font-semibold">Une erreur est survenue</h2>
          <p className="mt-2">L'application a rencontré une erreur et ne peut pas s'afficher correctement.</p>
          {this.state.error && (
            <details className="mt-4 whitespace-pre-wrap text-sm text-red-700">
              {this.state.error.toString()}
              {this.state.errorInfo && "\n" + this.state.errorInfo.componentStack}
            </details>
          )}
          <div className="mt-4">
            <button
              className="px-3 py-1 bg-red-600 text-white rounded"
              onClick={() => window.location.reload()}
            >
              Recharger
            </button>
          </div>
        </div>
      );
    }

    return this.props.children as React.ReactNode;
  }
}
