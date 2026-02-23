import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Navbar() {
    const { totalItems } = useCart();
    const { pathname }   = useLocation();

    const active = (path) =>
        pathname === path ? 'nav-link active' : 'nav-link';

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Link to="/">🛒 ShopLite</Link>
            </div>
            <div className="navbar-links">
                <Link to="/" className={active('/')}>Products</Link>
                <Link to="/cart" className={`${active('/cart')} cart-link`}>
                    Cart
                    {totalItems > 0 && (
                        <span className="cart-badge">{totalItems}</span>
                    )}
                </Link>
            </div>
        </nav>
    );
}
