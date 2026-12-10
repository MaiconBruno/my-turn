import { Component, type ReactNode } from 'react';
import { ErrorFallback } from './ErrorFallback';

/** Falha ao desenhar um bloco fica no próprio bloco; o resto da tela continua. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <ErrorFallback
        onRetry={() => {
          this.setState({ failed: false });
        }}
      />
    );
  }
}
