import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';      // Tailwind + your global styles
import './App.css';
import App from './App.jsx'; // Your main component

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
} else {
  console.error("Root element not found!");
}
