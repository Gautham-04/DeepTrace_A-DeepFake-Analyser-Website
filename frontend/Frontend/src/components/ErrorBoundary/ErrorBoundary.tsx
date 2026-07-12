import React, { Component, ErrorInfo } from 'react';
import styles from './ErrorBoundary.module.css';

interface Props { children: React.ReactNode; fallback?: React.ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className={styles.container}>
          <div className={styles.icon}>⚠</div>
          <h3 className={styles.title}>Something went wrong</h3>
          <p className={styles.message}>{this.state.error?.message}</p>
          <button className={styles.retry} onClick={() => this.setState({ hasError: false, error: null })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}