import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import '../css/app.css';

function App() {
    return (
        <CartProvider>
            <BrowserRouter>
                <Navbar />
                <main>
                    <Routes>
                        <Route path="/"                  element={<HomePage />} />
                        <Route path="/products/:id"      element={<ProductPage />} />
                        <Route path="/cart"              element={<CartPage />} />
                        <Route path="/orders/:id"        element={<OrderConfirmationPage />} />
                    </Routes>
                </main>
            </BrowserRouter>
        </CartProvider>
    );
}

createRoot(document.getElementById('app')).render(
    <StrictMode>
        <App />
    </StrictMode>
);
