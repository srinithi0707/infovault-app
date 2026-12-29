import React from 'react';
import { AppErrorScreen } from './AppErrorScreen';
import { AppErrorKind } from '../utils/errorHandler';

interface ErrorRetryCardProps {
  message?: string;
  error?: unknown;
  kind?: AppErrorKind;
  onRetry: () => void;
  onBackHome?: () => void;
}

export const ErrorRetryCard: React.FC<ErrorRetryCardProps> = ({
  message,
  error,
  kind,
  onRetry,
  onBackHome,
}) => (
  <AppErrorScreen
    error={error ?? message}
    kind={kind}
    context="load"
    compact
    onRetry={onRetry}
    onBackHome={onBackHome}
  />
);
