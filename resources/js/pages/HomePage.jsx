import { useState, useEffect, useCallback } from 'react';
import { getProducts } from '../api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function HomePage() {
    const [products, setProducts]   = useState([]);
    const [meta, setMeta]           = useState(null);
    const [page, setPage]           = useState(1);
    const [search, setSearch]       = useState('');
    const [category, setCategory]   = useState('');
    const [loading, setLoading]     = useState(false);
    const [error, setError]         = useState('');

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getProducts({ page, search: search || undefined, category: category || undefined });
            setProducts(data.data);
            setMeta(data.meta);
        } catch {
            setError('Failed to load products. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [page, search, category]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // Reset page when filters change
    const handleSearch = (e) => {
        setPage(1);
        setSearch(e.target.value);
    };

    const handleCategory = (e) => {
        setPage(1);
        setCategory(e.target.value);
    };

    return (
        <div className="page-container">
            <h1 className="page-title">Products</h1>

            {/* Filters */}
            <div className="filters">
                <input
                    type="search"
                    className="input"
                    placeholder="Search products…"
                    value={search}
                    onChange={handleSearch}
                    aria-label="Search products"
                />
                <select
                    className="input select"
                    value={category}
                    onChange={handleCategory}
                    aria-label="Filter by category"
                >
                    <option value="">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Footwear">Footwear</option>
                </select>
            </div>

            {loading && <LoadingSpinner />}

            {error && (
                <ErrorMessage message={error} onRetry={fetchProducts} />
            )}

            {!loading && !error && products.length === 0 && (
                <p className="empty-state">No products found. Try a different search.</p>
            )}

            <div className="product-grid">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
                <div className="pagination">
                    <button
                        className="btn btn-secondary"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                    >
                        ← Prev
                    </button>
                    <span className="page-info">
                        Page {meta.current_page} of {meta.last_page}
                    </span>
                    <button
                        className="btn btn-secondary"
                        disabled={page >= meta.last_page}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        Next →
                    </button>
                </div>
            )}
        </div>
    );
}
