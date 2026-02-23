export default function LoadingSpinner({ message = 'Loading…' }) {
    return (
        <div className="spinner-wrapper">
            <div className="spinner" aria-label="Loading" />
            <p className="spinner-text">{message}</p>
        </div>
    );
}
