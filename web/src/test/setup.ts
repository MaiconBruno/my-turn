import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './msw/server';

// O jsdom não implementa rolagem; a restauração de rolagem do router chama window.scrollTo.
window.scrollTo = () => undefined;

// O jsdom também não tem ResizeObserver, que o checkbox do Radix usa para medir o controle.
globalThis.ResizeObserver = class {
  observe() {
    return undefined;
  }
  unobserve() {
    return undefined;
  }
  disconnect() {
    return undefined;
  }
};

// Requisição sem handler é erro: nenhum teste conversa com a rede de verdade.
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
