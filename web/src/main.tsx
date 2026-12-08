import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app';
import { createQueryClient } from './lib/query';
import { createAppRouter } from './router';
import './index.css';

const container = document.getElementById('root');
if (container === null) throw new Error('Elemento #root não encontrado no index.html');

const queryClient = createQueryClient();
const router = createAppRouter(queryClient);

createRoot(container).render(
  <StrictMode>
    <App queryClient={queryClient} router={router} />
  </StrictMode>,
);
