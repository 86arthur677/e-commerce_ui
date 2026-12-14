import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // <--- Import propre
import './index.css'
import App from './App.jsx'
import { CartProvider } from "./pages/context/CartContext.jsx";
import { NotificationProvider } from './pages/context/NotificationContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NotificationProvider>
      <CartProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </CartProvider>
    </NotificationProvider>
  </StrictMode>
)