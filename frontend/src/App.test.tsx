import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('dashboard muestra enlace para añadir candidato', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole('link', { name: /añadir candidato/i }),
  ).toBeInTheDocument();
});

test('ruta de nuevo candidato muestra el formulario', () => {
  render(
    <MemoryRouter initialEntries={['/candidates/new']}>
      <App />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole('heading', { name: /nuevo candidato/i }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
});
