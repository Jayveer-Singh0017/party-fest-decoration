import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '40px 24px',
            maxWidth: '680px',
            margin: '40px auto',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #F1E5E7',
            boxShadow: '0 10px 25px -5px rgba(45, 27, 46, 0.08)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#FFF1F2',
              color: '#BE123C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <AlertCircle size={28} />
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2D1B2E', margin: '0 0 8px 0' }}>
            {this.props.fallbackTitle || 'Something went wrong rendering this section'}
          </h2>

          <p style={{ color: '#64748B', fontSize: '0.92rem', margin: '0 0 20px 0', lineHeight: 1.5 }}>
            {this.props.fallbackMessage ||
              'An unexpected runtime issue occurred. Your inputs and configuration have been protected.'}
          </p>

          {this.state.error && (
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '0.8rem',
                color: '#BE123C',
                textAlign: 'left',
                fontFamily: 'monospace',
                overflowX: 'auto',
                marginBottom: '24px',
              }}
            >
              {this.state.error.toString()}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              onClick={this.handleReset}
              className="btn btn-primary"
              style={{ gap: '8px', padding: '10px 20px' }}
            >
              <RefreshCw size={16} />
              <span>Reload Page</span>
            </button>
            <a
              href="/"
              className="btn btn-secondary"
              style={{ gap: '8px', padding: '10px 20px', textDecoration: 'none' }}
            >
              <Home size={16} />
              <span>Back to Store</span>
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
