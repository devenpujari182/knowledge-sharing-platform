import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

// Attempt to load react-quill (fallback to textarea if unavailable)
let ReactQuill = null
let quillLoaded = false
try {
  ReactQuill = (await import('react-quill')).default
  await import('react-quill/dist/quill.snow.css')
  quillLoaded = true
} catch {
  quillLoaded = false
}

const CATEGORIES = ['Technology', 'Science', 'Health', 'Business', 'Education', 'General', 'Programming', 'Design', 'Productivity']

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link'],
    ['clean'],
  ],
}

const QUILL_FORMATS = ['header', 'bold', 'italic', 'underline', 'strike', 'list', 'bullet', 'blockquote', 'code-block', 'link']

export default function CreateEditArticlePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'General',
    tags: '',
    status: 'published',
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  // AI state
  const [aiLoading, setAiLoading] = useState({})
  const [aiResult, setAiResult] = useState(null) // { label, value, type }

  // Fetch article for edit mode
  useEffect(() => {
    if (!isEdit) return
    const fetchArticle = async () => {
      try {
        const { data } = await api.get(`/articles/${id}`)
        const a = data.data
        setForm({
          title: a.title,
          content: a.content,
          category: a.category,
          tags: a.tags || '',
          status: a.status,
        })
      } catch {
        toast.error('Article not found.')
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    fetchArticle()
  }, [id, isEdit, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('Title is required'); return }
    if (!form.content.trim()) { toast.error('Content is required'); return }
    if (!form.category) { toast.error('Category is required'); return }

    setSaving(true)
    try {
      if (isEdit) {
        await api.put(`/articles/${id}`, form)
        toast.success('Article updated!')
        navigate(`/articles/${id}`)
      } else {
        const { data } = await api.post('/articles', form)
        toast.success('Article published! AI summary generated ✨')
        navigate(`/articles/${data.data.id}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  // ─── AI Actions ─────────────────────────────────────────────────────────────
  const setAiLoad = (key, val) => setAiLoading(prev => ({ ...prev, [key]: val }))

  const handleImprove = async () => {
    const plainText = form.content.replace(/<[^>]+>/g, ' ').trim()
    if (!plainText) { toast.error('Please add some content first.'); return }
    setAiLoad('improve', true)
    setAiResult(null)
    try {
      const { data } = await api.post('/articles/ai/improve', { text: plainText })
      setAiResult({ label: '✨ Improved Text', value: data.data.improved, type: 'improve' })
      toast.success('AI improved your text!')
    } catch { toast.error('AI request failed.') }
    finally { setAiLoad('improve', false) }
  }

  const handleSuggestTitle = async () => {
    if (!form.content.trim()) { toast.error('Add some content first.'); return }
    setAiLoad('title', true)
    setAiResult(null)
    try {
      const { data } = await api.post('/articles/ai/title', { content: form.content, currentTitle: form.title })
      setAiResult({ label: '💡 Suggested Title', value: data.data.title, type: 'title' })
      toast.success('Title suggestion ready!')
    } catch { toast.error('AI request failed.') }
    finally { setAiLoad('title', false) }
  }

  const handleSuggestTags = async () => {
    if (!form.content.trim()) { toast.error('Add some content first.'); return }
    setAiLoad('tags', true)
    setAiResult(null)
    try {
      const { data } = await api.post('/articles/ai/tags', { content: form.content, title: form.title })
      const tags = Array.isArray(data.data.tags) ? data.data.tags.join(', ') : data.data.tags
      setAiResult({ label: '🏷️ Suggested Tags', value: tags, type: 'tags' })
      toast.success('Tag suggestions ready!')
    } catch { toast.error('AI request failed.') }
    finally { setAiLoad('tags', false) }
  }

  const handleSummarize = async () => {
    if (!form.content.trim()) { toast.error('Add some content first.'); return }
    setAiLoad('summary', true)
    setAiResult(null)
    try {
      const { data } = await api.post('/articles/ai/summarize', { content: form.content })
      setAiResult({ label: '📋 AI Summary', value: data.data.summary, type: 'summary' })
      toast.success('Summary generated!')
    } catch { toast.error('AI request failed.') }
    finally { setAiLoad('summary', false) }
  }

  const applyAiResult = () => {
    if (!aiResult) return
    if (aiResult.type === 'improve') {
      setForm(prev => ({ ...prev, content: aiResult.value }))
      toast.success('Content updated with improved text!')
    } else if (aiResult.type === 'title') {
      setForm(prev => ({ ...prev, title: aiResult.value }))
      toast.success('Title updated!')
    } else if (aiResult.type === 'tags') {
      setForm(prev => ({ ...prev, tags: aiResult.value }))
      toast.success('Tags applied!')
    }
    setAiResult(null)
  }

  if (loading) return <LoadingSpinner message="Loading article..." />

  const anyAiLoading = Object.values(aiLoading).some(Boolean)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Article' : 'New Article'}</h1>
        <p className="page-subtitle">
          {isEdit ? 'Update your article below.' : 'Share your knowledge with the community.'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="editor-layout">
          {/* Main Editor */}
          <div className="editor-main">
            {/* Title */}
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                placeholder="Enter a compelling title..."
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                maxLength={255}
              />
            </div>

            {/* Category + Status */}
            <div className="flex gap-2 wrap">
              <div className="form-group" style={{ flex: 1, minWidth: 150 }}>
                <label className="form-label">Category *</label>
                <select
                  className="form-select"
                  value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: 150 }}>
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={form.status}
                  onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label className="form-label">Tags <span className="text-muted">(comma-separated)</span></label>
              <input
                className="form-input"
                placeholder="react, javascript, tutorial..."
                value={form.tags}
                onChange={e => setForm(p => ({ ...p, tags: e.target.value }))}
              />
            </div>

            {/* Content Editor */}
            <div className="form-group">
              <label className="form-label">Content *</label>
              {quillLoaded && ReactQuill ? (
                <div className="quill-wrapper">
                  <ReactQuill
                    theme="snow"
                    value={form.content}
                    onChange={val => setForm(p => ({ ...p, content: val }))}
                    modules={QUILL_MODULES}
                    formats={QUILL_FORMATS}
                    placeholder="Start writing your article..."
                  />
                </div>
              ) : (
                <textarea
                  className="fallback-textarea"
                  placeholder="Start writing your article..."
                  value={form.content}
                  onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                />
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-2 items-center wrap">
              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving ? '⏳ Saving...' : isEdit ? '✅ Update Article' : '🚀 Publish Article'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(isEdit ? `/articles/${id}` : '/')}
              >
                Cancel
              </button>
            </div>
          </div>

          {/* AI Sidebar */}
          <aside className="editor-sidebar">
            <div className="ai-panel">
              <div className="ai-panel-title">
                <span>✦</span> AI Writing Assistant
              </div>

              <div className="ai-actions">
                <button
                  type="button"
                  className="btn btn-ai btn-sm btn-full"
                  onClick={handleImprove}
                  disabled={anyAiLoading}
                >
                  {aiLoading.improve ? '⏳ Improving...' : '✨ Improve with AI'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-full"
                  onClick={handleSuggestTitle}
                  disabled={anyAiLoading}
                >
                  {aiLoading.title ? '⏳ Thinking...' : '💡 Suggest Better Title'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-full"
                  onClick={handleSuggestTags}
                  disabled={anyAiLoading}
                >
                  {aiLoading.tags ? '⏳ Analyzing...' : '🏷️ Suggest Tags'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-full"
                  onClick={handleSummarize}
                  disabled={anyAiLoading}
                >
                  {aiLoading.summary ? '⏳ Summarizing...' : '📋 Preview Summary'}
                </button>
              </div>

              {aiResult && (
                <div className="ai-result">
                  <div className="ai-result-label">{aiResult.label}</div>
                  <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    {typeof aiResult.value === 'string'
                      ? aiResult.value.slice(0, 400) + (aiResult.value.length > 400 ? '...' : '')
                      : aiResult.value}
                  </p>
                  {aiResult.type !== 'summary' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: '0.75rem', width: '100%' }}
                      onClick={applyAiResult}
                    >
                      ✅ Apply
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="ai-panel">
              <div className="ai-panel-title">ℹ️ Tips</div>
              <ul style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.8, paddingLeft: '1rem' }}>
                <li>AI summary generated on save</li>
                <li>Use tags for better discovery</li>
                <li>Save as Draft to edit before publishing</li>
                <li>Add real OpenAI key for full AI</li>
              </ul>
            </div>
          </aside>
        </div>
      </form>
    </div>
  )
}
