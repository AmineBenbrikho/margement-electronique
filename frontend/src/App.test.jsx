import { render, screen } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import App from './App.jsx';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('affiche que le serveur est connecté quand l’API répond', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true });

    render(<App />);

    expect(await screen.findByText('Serveur et base de données connectés.')).toBeInTheDocument();
  });

  it('affiche une erreur quand l’API ne répond pas', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('réseau coupé'));

    render(<App />);

    expect(await screen.findByText('Le serveur ne répond pas.')).toBeInTheDocument();
  });
});
