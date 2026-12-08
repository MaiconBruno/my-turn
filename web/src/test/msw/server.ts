import { setupServer } from 'msw/node';
import { handlers } from './handlers';

/** Servidor do MSW: simula a API no nível de rede, sem mockar Axios nem hooks. */
export const server = setupServer(...handlers);
