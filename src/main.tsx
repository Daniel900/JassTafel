import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { preloadCardPictures } from './components/CardImage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Load the card pictures in the background right after start, so they are ready when someone melds.
setTimeout(() => void preloadCardPictures(), 300);
