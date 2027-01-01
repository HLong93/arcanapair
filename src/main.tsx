import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
// The prerendered card spread must be styled before the lazy calculator loads.
import './styles/forecast.css';
import './styles/karmic-decoder.css';
import './styles/money-line-calculator.css';
import './styles/costar-comparison.css';
import './styles/guides.css';
import App from './App';
import { initializeAnalytics } from './lib/analytics';
import { installErrorTelemetry } from './lib/telemetry';

initializeAnalytics();
installErrorTelemetry();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
