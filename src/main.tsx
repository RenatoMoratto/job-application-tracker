import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { inicia } from './estado/inicio';
import './estilos/index.css';

async function comeca() {
  // Some do build: import.meta.env.DEV é falso em produção.
  if (import.meta.env.DEV && import.meta.env.VITE_DADOS_SIMULADOS === 'true' && !window.claude) {
    const { simulaClaude } = await import('./dev/claudeSimulado');
    window.claude = simulaClaude();
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  inicia();
}

void comeca();
