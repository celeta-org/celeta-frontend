import { setupServer } from 'msw/node';

// O cliente usa caminhos relativos (mesma origem); os handlers casam pelo caminho.
export const API = '/api/v1';
export const server = setupServer();
