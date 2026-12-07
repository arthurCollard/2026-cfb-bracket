import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { BASE, PCT } from './base.js';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App base={BASE} pct={PCT} />
  </StrictMode>,
);
