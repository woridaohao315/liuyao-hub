import React from 'react';

interface ErrorBoundaryProps {
  moduleName: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || '模块渲染异常' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="hub-error-box" role="alert">
          <h3>「{this.props.moduleName}」模块暂时无法渲染</h3>
          <p>{this.state.message}</p>
          <button
            type="button"
            className="hub-retry-btn"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            重试加载
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
