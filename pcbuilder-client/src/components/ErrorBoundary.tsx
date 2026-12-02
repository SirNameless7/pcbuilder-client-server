import React, { Component } from 'react';
import type { ReactNode } from 'react';
import { Result, Button } from 'antd';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught rendering error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '50px', display: 'flex', justifyContent: 'center', height: '100vh', alignItems: 'center' }}>
          <Result
            status="500"
            title="Ой! Что-то сломалось"
            subTitle="Произошла непредвиденная ошибка на клиенте при рендеринге компонента."
            extra={<Button type="primary" onClick={() => window.location.reload()}>Перезагрузить страницу</Button>}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
