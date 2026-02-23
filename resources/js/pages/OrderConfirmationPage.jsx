import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrder } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function OrderConfirmationPage() {
    const { id } = useParams();
    const [order, setOrder]   = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]   = useState('');

    useEffect(() => {
        getOrder(id)
            .then((data) => setOrder(data.data))
            .catch(() => setError('Could not load order details.'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <LoadingSpinner message="Loading order…" />;
    if (error)   return <ErrorMessage message={error} />;
    if (!order)  return null;

    return (
        <div className="page-container order-confirmation">
            <div className="confirmation-icon">✅</div>
            <h1 className="page-title">Order Confirmed!</h1>
            <p className="confirmation-subtitle">
                Thank you, <strong>{order.customer_name}</strong>. Your order has been placed successfully.
            </p>

            <div className="order-card">
                <div className="order-meta">
                    <div className="order-meta-item">
                        <span className="label">Order ID</span>
                        <span className="value">#{order.id}</span>
                    </div>
                    <div className="order-meta-item">
                        <span className="label">Status</span>
                        <span className={`status-badge status-${order.status}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                    </div>
                    <div className="order-meta-item">
                        <span className="label">Email</span>
                        <span className="value">{order.customer_email}</span>
                    </div>
                    <div className="order-meta-item">
                        <span className="label">Shipping To</span>
                        <span className="value">{order.shipping_address}</span>
                    </div>
                </div>

                <h2 className="order-items-title">Order Summary</h2>
                <table className="order-items-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th className="text-right">Qty</th>
                            <th className="text-right">Unit Price</th>
                            <th className="text-right">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item) => (
                            <tr key={item.id}>
                                <td>{item.product?.name ?? `Product #${item.product_id}`}</td>
                                <td className="text-right">{item.quantity}</td>
                                <td className="text-right">${item.unit_price.toFixed(2)}</td>
                                <td className="text-right">${item.subtotal.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={3} className="text-right total-label">Total</td>
                            <td className="text-right total-value">${order.total_amount.toFixed(2)}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <Link to="/" className="btn btn-primary">Continue Shopping</Link>
        </div>
    );
}
