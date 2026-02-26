import { Link } from 'react-router-dom'

export default function ArticleCard({ article }) {
  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  const parsedTags = article.tags
    ? article.tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 4)
    : []

  return (
    <Link to={`/articles/${article.id}`} className="article-card">
      <div className="article-card-category">{article.category}</div>
      <h3 className="article-card-title">{article.title}</h3>
      {article.summary && (
        <p className="article-card-summary">
          {article.summary.length > 150 ? article.summary.slice(0, 150) + '...' : article.summary}
        </p>
      )}
      {parsedTags.length > 0 && (
        <div className="article-card-tags">
          {parsedTags.map(tag => (
            <span key={tag} className="tag">#{tag}</span>
          ))}
        </div>
      )}
      <div className="article-card-meta">
        <span>By {article.author_name}</span>
        <span>{formatDate(article.created_at)}</span>
      </div>
    </Link>
  )
}
