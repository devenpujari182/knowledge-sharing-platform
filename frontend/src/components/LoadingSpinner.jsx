export default function LoadingSpinner({ message }) {
  return (
    <div className="spinner-wrapper">
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" />
        {message && <p style={{ color: 'var(--text-muted)', marginTop: '1rem', fontSize: '0.9rem' }}>{message}</p>}
      </div>
    </div>
  )
}
