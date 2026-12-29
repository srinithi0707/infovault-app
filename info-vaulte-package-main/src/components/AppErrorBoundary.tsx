import React from 'react';
import { AppErrorScreen } from './AppErrorScreen';
import { logTechnicalError } from '../utils/errorHandler';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
  onResetToHome?: () => void;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  error: unknown;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: unknown) {
    logTechnicalError('ErrorBoundary', error);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  private handleBackHome = () => {
    this.setState({ hasError: false, error: null });
    this.props.onResetToHome?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <AppErrorScreen
          kind="unexpected"
          onRetry={this.handleRetry}
          onBackHome={this.props.onResetToHome ? this.handleBackHome : undefined}
        />
      );
    }
    return this.props.children;
  }
}
