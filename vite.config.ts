import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' pozwala później wrzucić zbudowaną grę na GitHub Pages bez zmian w kodzie.
export default defineConfig({
  base: './',
  plugins: [react()],
});
