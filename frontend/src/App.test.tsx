import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('shows the loading state while the route loads', () => {
  render(<App />);
  expect(screen.getByText(/Loading page\.\.\./i)).toBeInTheDocument();
});
