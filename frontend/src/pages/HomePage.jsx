import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import ArticleCard from '../components/ArticleCard'
import LoadingSpinner from '../components/LoadingSpinner'

const CATEGORIES = ['all', 'Technology', 'Science', 'Health', 'Business', 'Education', 'General', 'Programming', 'Design', 'Productivity']

export default function HomePage() {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState(CATEGORIES)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(timer)
  }, [search])

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12 }
      if (debouncedSearch) params.search = debouncedSearch
      if (category !== 'all') params.category = category
      const { data } = await api.get('/articles', { params })
      setArticles(data.data?.articles ?? [])
      const d = data.data
      setPagination(d ? { total: d.total, page: d.page, totalPages: d.pages } : null)
    } catch {
      setArticles([])
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, category, page])

  useEffect(() => {
    fetchArticles()
  }, [fetchArticles])

  // Reset page when search/category changes
  useEffect(() => { setPage(1) }, [debouncedSearch, category])

  // Fetch distinct categories from API
  useEffect(() => {
    api.get('/articles/categories')
      .then(({ data }) => {
        if (data.data?.length) {
          setCategories(['all', ...data.data])
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <h1 className="hero-title">
          Share Knowledge,<br />
          <span className="hero-title-gradient">Fuel Innovation</span>
        </h1>
        <p className="hero-subtitle">
          Discover articles written by a community of experts. Powered by AI to help you write better.
        </p>
        <Link to="/signup" className="btn btn-primary btn-lg">
          ✦ Start Writing Today
        </Link>
      </section>

      {/* Content */}
      <div className="page">
        {/* Search + Filter */}
        <div className="search-bar">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search articles by title, content or tags..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Results Header */}
        {!loading && pagination && (
          <p className="text-muted mb-2" style={{ fontSize: '0.875rem' }}>
            {pagination.total} article{pagination.total !== 1 ? 's' : ''} found
            {debouncedSearch && ` for "${debouncedSearch}"`}
            {category !== 'all' && ` in ${category}`}
          </p>
        )}

        {/* Articles Grid */}
        {loading ? (
          <LoadingSpinner message="Loading articles..." />
        ) : articles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p className="empty-state-text">No articles found. Be the first to write one!</p>
            <Link to="/signup" className="btn btn-primary mt-2">Get Started</Link>
          </div>
        ) : (
          <>
            <div className="articles-grid">
              {articles.map(article => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex gap-2 items-center justify-between mt-4" style={{ marginTop: '2rem' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ← Previous
                </button>
                <span className="text-muted" style={{ fontSize: '0.875rem' }}>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
