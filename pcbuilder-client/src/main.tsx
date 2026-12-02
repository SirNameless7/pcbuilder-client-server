import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ConfigProvider, theme } from 'antd'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ConfigProvider theme={{ 
          algorithm: theme.darkAlgorithm, 
          token: { 
            colorBgBase: '#141414', 
            colorTextBase: '#fafafa',
            colorTextHeading: '#ffffff',
            fontSize: 14,
            fontSizeHeading1: 24,
            fontSizeHeading2: 20,
            fontSizeHeading3: 16,
          } 
        }}>
          <AuthProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </AuthProvider>
        </ConfigProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
)
