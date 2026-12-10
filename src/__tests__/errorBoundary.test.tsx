import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

function ThrowingComponent(): React.ReactNode {
  throw new Error('Test rendering error');
}

describe('ErrorBoundary', () => {
  it('renders children when there is no error', () => {
    const html = renderToStaticMarkup(
      <ErrorBoundary>
        <div>App Shell</div>
      </ErrorBoundary>
    );
    expect(html).toContain('App Shell');
  });

  it('provides getDerivedStateFromError fallback state with error message', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const nextState = ErrorBoundary.getDerivedStateFromError(new Error('Test rendering error'));
    expect(nextState).toEqual({
      hasError: true,
      errorMessage: 'Test rendering error',
    });
    spy.mockRestore();
  });

  it('ThrowingComponent throws as expected for ErrorBoundary', () => {
    expect(() => renderToStaticMarkup(<ThrowingComponent />)).toThrow('Test rendering error');
  });
});
