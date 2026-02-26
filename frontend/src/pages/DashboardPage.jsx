import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/users/dashboard')
      setDashboard(data.data)
    } catch {
      toast.error('Failed to load dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchDashboard() }, [])

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return
    setDeletingId(id)
    try {
      await api.delete(`/articles/${id}`)
      toast.success('Article deleted.')
      setDashboard(prev => ({
        ...prev,
        articles: prev.articles.filter(a => a.id !== id),
        stats: {
          ...prev.stats,
          total_articles: prev.stats.total_articles - 1,
          published: prev.articles.find(a => a.id === id)?.status === 'published'
            ? prev.stats.published - 1
            : prev.stats.published,
        },
      }))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.')
    } finally {
      setDeletingId(null)
    }
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  if (loading) return <LoadingSpinner message="Loading dashboard..." />

  const { stats, articles } = dashboard || {}

  return (
    <div className="page">
      {/* Header */}
      <div className="flex items-center justify-between wrap mb-2" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">My Dashboard</h1>
          <p className="page-subtitle">Welcome back, <strong>{user?.username}</strong> 👋</p>
        </div>
        <Link to="/articles/new" className="btn btn-primary">
          ✦ New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats?.total_articles ?? 0}</div>
          <div className="stat-label">Total Articles</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats?.published ?? 0}</div>
          <div className="stat-label">Published</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats?.drafts ?? 0}</div>
          <div className="stat-label">Drafts</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{user?.role === 'admin' ? '⭐' : '👤'}</div>
          <div className="stat-label">{user?.role === 'admin' ? 'Admin' : 'Author'}</div>
        </div>
      </div>

      {/* Articles Table */}
      <div className="card" style={{ overflowX: 'auto' }}>
        <div className="flex items-center justify-between mb-2" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>My Articles</h2>
          <span className="text-muted" style={{ fontSize: '0.875rem' }}>
            {articles?.length ?? 0} articles
          </span>
        </div>

        {!articles || articles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p className="empty-state-text">You haven&apos;t written any articles yet.</p>
            <Link to="/articles/new" className="btn btn-primary mt-2">
              Write Your First Article
            </Link>
          </div>
        ) : (
          <table className="articles-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map(article => (
                <tr key={article.id}>
                  <td>
                    <Link
                      to={`/articles/${article.id}`}
                      style={{ color: 'var(--text-primary)', fontWeight: 500 }}
                    >
                      {article.title.length > 60
                        ? article.title.slice(0, 60) + '...'
                        : article.title}
                    </Link>
                  </td>
                  <td>
                    <span className="tag">{article.category}</span>
                  </td>
                  <td>
                    <span className={`status-badge ${article.status}`}>
                      {article.status}
                    </span>
                  </td>
                  <td>{formatDate(article.created_at)}</td>
                  <td>
                    <div className="table-actions">
                      <Link
                        to={`/articles/${article.id}/edit`}
                        className="btn btn-secondary btn-sm"
                      >
                        Edit
                      </Link>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(article.id, article.title)}
                        disabled={deletingId === article.id}
                      >
                        {deletingId === article.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Account Info */}
      <div className="card mt-2" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Account Info</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.6rem 1.5rem', fontSize: '0.875rem' }}>
          <span className="text-muted">Username</span>
          <span>{user?.username}</span>
          <span className="text-muted">Email</span>
          <span>{user?.email}</span>
          <span className="text-muted">Role</span>
          <span style={{ textTransform: 'capitalize' }}>{user?.role}</span>
        </div>
      </div>
    </div>
  )
}
