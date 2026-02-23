import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct } from '../api';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function ProductPage() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState('');

    const { addItem, items } = useCart();
    const inCart = items.some((i) => i.product.id === Number(id));

    useEffect(() => {
        setLoading(true);
        setError('');
        getProduct(id)
            .then((data) => setProduct(data.data))
            .catch(() => setError('Product not found or failed to load.'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <LoadingSpinner />;
    if (error)   return <ErrorMessage message={error} />;
    if (!product) return null;

    return (
        <div className="page-container">
            <Link to="/" className="back-link">← Back to Products</Link>

            <div className="product-detail">
                {product.image_url && (
                    <div className="product-detail-image-wrapper">
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="product-detail-image"
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                    </div>
                )}

                <div className="product-detail-info">
                    {product.category && (
                        <span className="product-category">{product.category}</span>
                    )}
                    <h1 className="product-detail-name">{product.name}</h1>
                    <p className="product-detail-description">{product.description}</p>

                    <div className="product-detail-meta">
                        <span className="product-price large">${product.price.toFixed(2)}</span>
                        <span
                            className={`product-stock ${
                                product.stock === 0 ? 'out-of-stock' : ''
                            }`}
                        >
                            {product.stock === 0
                                ? 'Out of stock'
                                : `${product.stock} in stock`}
                        </span>
                    </div>

                    <div className="product-detail-actions">
                        <button
                            className={`btn btn-large ${inCart ? 'btn-secondary' : 'btn-primary'}`}
                            disabled={product.stock === 0}
                            onClick={() => addItem(product)}
                        >
                            {inCart ? '✓ Added to Cart' : 'Add to Cart'}
                        </button>
                        {inCart && (
                            <Link to="/cart" className="btn btn-large btn-outline">
                                View Cart →
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
