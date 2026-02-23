import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
    const { addItem, items } = useCart();
    const inCart = items.some((i) => i.product.id === product.id);

    return (
        <div className="product-card">
            {product.image_url && (
                <Link to={`/products/${product.id}`}>
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="product-card-image"
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                </Link>
            )}
            <div className="product-card-body">
                {product.category && (
                    <span className="product-category">{product.category}</span>
                )}
                <h3 className="product-name">
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                </h3>
                <p className="product-description">
                    {product.description?.length > 90
                        ? product.description.slice(0, 90) + '…'
                        : product.description}
                </p>
                <div className="product-card-footer">
                    <span className="product-price">${product.price.toFixed(2)}</span>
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
                <button
                    className={`btn ${inCart ? 'btn-secondary' : 'btn-primary'}`}
                    disabled={product.stock === 0}
                    onClick={() => addItem(product)}
                >
                    {inCart ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
}
