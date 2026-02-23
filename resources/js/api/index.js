import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1',
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

// ── Products ─────────────────────────────────────────────────────────────────

/**
 * Fetch a paginated list of products.
 * @param {object} params - Optional query params: page, search, category
 */
export const getProducts = (params = {}) =>
    api.get('/products', { params }).then((res) => res.data);

/**
 * Fetch a single product by ID.
 * @param {number} id
 */
export const getProduct = (id) =>
    api.get(`/products/${id}`).then((res) => res.data);

// ── Orders ────────────────────────────────────────────────────────────────────

/**
 * Create a new order.
 * @param {object} payload - { customer_name, customer_email, customer_phone, shipping_address, notes, items }
 */
export const createOrder = (payload) =>
    api.post('/orders', payload).then((res) => res.data);

/**
 * Fetch a single order by ID.
 * @param {number} id
 */
export const getOrder = (id) =>
    api.get(`/orders/${id}`).then((res) => res.data);

export default api;
