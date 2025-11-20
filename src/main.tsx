import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import './index.css'
import App from './App'
import ErrorBoundary from './ErrorBoundary/GlobalErrorBoundary'
import 'bootstrap/dist/css/bootstrap.min.css';
import './assets/styles/design-tokens.css';
import './assets/styles/form-styles.css';
import './assets/styles/button-hover.css';

// Initialize theme on app load
const savedTheme = localStorage.getItem('louna_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

createRoot(document.getElementById('root') as HTMLElement).render(
    <ErrorBoundary>
      <Provider store={store}>
        <App />
      </Provider>
    </ErrorBoundary>
)
