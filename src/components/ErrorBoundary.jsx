import React, { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-card p-8 flex flex-col items-center justify-center text-center space-y-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)' }}
          >
            <AlertTriangle
              className="w-7 h-7"
              style={{ color: '#ef4444' }}
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Something went wrong
            </h3>
            <p
              className="text-sm max-w-md"
              style={{ color: '#94a3b8' }}
            >
              {this.state.error?.message || 'An unexpected error occurred while rendering this component.'}
            </p>
          </div>

          <button
            onClick={this.handleRetry}
            className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
            }}
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
