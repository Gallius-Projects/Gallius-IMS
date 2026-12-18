import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ErrorBoundary } from 'react-error-boundary';
import App from './App';
import './index.css';
import { LibrariesProvider } from './contexts/LibrariesContext';
import { UserProvider } from './contexts/UserContext';

function Fallback({ error, resetErrorBoundary }) {
  return (
    <div
      style={{
        padding: '2rem',
        fontFamily: 'sans-serif',
        color: '#721c24',
        backgroundColor: '#f8d7da',
        border: '1px solid #f5c6cb',
        margin: '2rem',
        borderRadius: '4px',
      }}
    >
      <h2>Something went wrong:</h2>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{error.message}</pre>
      <button
        onClick={resetErrorBoundary}
        style={{ cursor: 'pointer', marginTop: '1rem', padding: '0.5rem 1rem' }}
      >
        Try again
      </button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary FallbackComponent={Fallback}>
      <BrowserRouter>
        <ThemeProvider>
          <UserProvider>
            <LibrariesProvider>
              <App />
            </LibrariesProvider>
          </UserProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
