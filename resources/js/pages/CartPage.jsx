import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder } from '../api';

const INITIAL_FORM = {
    customer_name:    '',
    customer_email:   '',
    customer_phone:   '',
    shipping_address: '',
    notes:            '',
};

export default function CartPage() {
    const { items, removeItem, updateQty, clearCart, totalAmount } = useCart();
    const navigate = useNavigate();

    const [form, setForm]           = useState(INITIAL_FORM);
    const [errors, setErrors]       = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [apiError, setApiError]   = useState('');

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    };

    const validate = () => {
        const errs = {};
        if (!form.customer_name.trim())    errs.customer_name    = 'Name is required.';
        if (!form.customer_email.trim())   errs.customer_email   = 'Email is required.';
        else if (!/\S+@\S+\.\S+/.test(form.customer_email))
            errs.customer_email = 'Enter a valid email.';
        if (!form.shipping_address.trim()) errs.shipping_address = 'Address is required.';
        return errs;
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setApiError('');

        const errs = validate();
        if (Object.keys(errs).length) {
            setErrors(errs);
            return;
        }

        const payload = {
            ...form,
            items: items.map((i) => ({
                product_id: i.product.id,
                quantity:   i.quantity,
            })),
        };

        setSubmitting(true);
        try {
            const data = await createOrder(payload);
            clearCart();
            navigate(`/orders/${data.data.id}`);
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                (err.response?.data?.errors
                    ? Object.values(err.response.data.errors).flat().join(' ')
                    : 'Failed to place order. Please try again.');
            setApiError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="page-container empty-cart">
                <h1 className="page-title">Your Cart</h1>
                <p className="empty-state">Your cart is empty.</p>
                <Link to="/" className="btn btn-primary">Browse Products</Link>
            </div>
        );
    }

    return (
        <div className="page-container">
            <h1 className="page-title">Your Cart</h1>

            <div className="cart-layout">
                {/* Cart Items */}
                <section className="cart-items">
                    {items.map(({ product, quantity }) => (
                        <div key={product.id} className="cart-item">
                            {product.image_url && (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="cart-item-image"
                                    onError={(e) => (e.currentTarget.style.display = 'none')}
                                />
                            )}
                            <div className="cart-item-info">
                                <p className="cart-item-name">
                                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                                </p>
                                <p className="cart-item-price">${product.price.toFixed(2)} each</p>
                            </div>
                            <div className="cart-item-qty">
                                <button
                                    className="qty-btn"
                                    onClick={() => updateQty(product.id, quantity - 1)}
                                    aria-label="Decrease quantity"
                                >
                                    −
                                </button>
                                <span className="qty-value">{quantity}</span>
                                <button
                                    className="qty-btn"
                                    onClick={() => updateQty(product.id, quantity + 1)}
                                    disabled={quantity >= product.stock}
                                    aria-label="Increase quantity"
                                >
                                    +
                                </button>
                            </div>
                            <p className="cart-item-subtotal">
                                ${(product.price * quantity).toFixed(2)}
                            </p>
                            <button
                                className="cart-item-remove"
                                onClick={() => removeItem(product.id)}
                                aria-label="Remove item"
                            >
                                ✕
                            </button>
                        </div>
                    ))}

                    <div className="cart-total">
                        <span>Total</span>
                        <span className="cart-total-amount">${totalAmount.toFixed(2)}</span>
                    </div>
                </section>

                {/* Checkout Form */}
                <section className="checkout-form-wrapper">
                    <h2>Customer Details</h2>
                    <form onSubmit={handlePlaceOrder} noValidate>
                        <div className="form-group">
                            <label htmlFor="customer_name">Full Name *</label>
                            <input
                                id="customer_name"
                                name="customer_name"
                                type="text"
                                className={`input ${errors.customer_name ? 'input-error' : ''}`}
                                value={form.customer_name}
                                onChange={handleChange}
                                placeholder="John Doe"
                            />
                            {errors.customer_name && (
                                <span className="field-error">{errors.customer_name}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="customer_email">Email *</label>
                            <input
                                id="customer_email"
                                name="customer_email"
                                type="email"
                                className={`input ${errors.customer_email ? 'input-error' : ''}`}
                                value={form.customer_email}
                                onChange={handleChange}
                                placeholder="john@example.com"
                            />
                            {errors.customer_email && (
                                <span className="field-error">{errors.customer_email}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="customer_phone">Phone</label>
                            <input
                                id="customer_phone"
                                name="customer_phone"
                                type="tel"
                                className="input"
                                value={form.customer_phone}
                                onChange={handleChange}
                                placeholder="+1 555 000 0000"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="shipping_address">Shipping Address *</label>
                            <textarea
                                id="shipping_address"
                                name="shipping_address"
                                className={`input textarea ${errors.shipping_address ? 'input-error' : ''}`}
                                value={form.shipping_address}
                                onChange={handleChange}
                                placeholder="123 Main St, City, Country"
                                rows={3}
                            />
                            {errors.shipping_address && (
                                <span className="field-error">{errors.shipping_address}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="notes">Order Notes</label>
                            <textarea
                                id="notes"
                                name="notes"
                                className="input textarea"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Any special instructions…"
                                rows={2}
                            />
                        </div>

                        {apiError && (
                            <div className="error-box" role="alert">{apiError}</div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-large btn-full"
                            disabled={submitting}
                        >
                            {submitting ? 'Placing Order…' : `Place Order · $${totalAmount.toFixed(2)}`}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}
