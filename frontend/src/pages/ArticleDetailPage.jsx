import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

export default function ArticleDetailPage() {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/articles/${id}`)
        setArticle(data.data)
      } catch {
        toast.error('Article not found.')
        navigate('/')
      } finally {
        setLoading(false)
      }
    }
    fetchArticle()
  }, [id, navigate])

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this article?')) return
    setDeleting(true)
    try {
      await api.delete(`/articles/${id}`)
      toast.success('Article deleted.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const parsedTags = article?.tags
    ? article.tags.split(',').map(t => t.trim()).filter(Boolean)
    : []

  if (loading) return <LoadingSpinner message="Loading article..." />

  if (!article) return null

  const isOwner = user?.id === article.author_id

  return (
    <article className="article-detail">
      <div className="article-detail-header">
        <Link to="/" className="btn btn-secondary btn-sm mb-2" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
          ← Back to Articles
        </Link>

        <div className="flex wrap gap-2 items-center mb-2">
          <span className="tag" style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }}>
            {article.category}
          </span>
          {isOwner && (
            <div className="flex gap-2" style={{ marginLeft: 'auto' }}>
              <Link to={`/articles/${id}/edit`} className="btn btn-secondary btn-sm">
                ✏️ Edit
              </Link>
              <button
                onClick={handleDelete}
                className="btn btn-danger btn-sm"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          )}
        </div>

        <h1 className="article-detail-title">{article.title}</h1>

        <div className="article-detail-meta">
          <span>✍️ By <strong>{article.author_name}</strong></span>
          <span>📅 {formatDate(article.created_at)}</span>
          {article.updated_at !== article.created_at && (
            <span>✏️ Updated {formatDate(article.updated_at)}</span>
          )}
        </div>

        {article.summary && (
          <div className="article-detail-summary">
            <strong>Summary (AI Generated):</strong> {article.summary}
          </div>
        )}

        {parsedTags.length > 0 && (
          <div className="article-card-tags mb-2">
            {parsedTags.map(tag => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div
        className="article-detail-content"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
        {isAuthenticated && (
          <div className="flex gap-2 wrap">
            <Link to="/articles/new" className="btn btn-primary">
              ✦ Write an Article
            </Link>
            <Link to="/" className="btn btn-secondary">
              Browse More
            </Link>
          </div>
        )}
      </div>
    </article>
  )
}
