import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, Globe, RefreshCw, Send, Save, Trash2 } from 'lucide-react'
import { useData } from '../store/DataContext'
import { useToast } from '../store/ToastContext'
import { Badge, ConfirmDialog, EmptyState, Field, Section, Select } from '../components/ui'
import { SingleImageUpload } from '../components/ImageUploader'
import RichEditor from '../components/RichEditor'
import SeoPreview, { LengthMeter, SEO_LIMITS } from '../components/SeoPreview'
import { ARTICLE_CATEGORIES, ARTICLE_STATUS } from '../data/options'
import { formatDate, formatNumber } from '../utils/format'

const EMPTY = {
  title: '',
  slug: '',
  category: ARTICLE_CATEGORIES[0],
  cover: null,
  excerpt: '',
  content: '',
  seoTitle: '',
  seoDescription: '',
  status: 'draft',
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** 英數標題轉成 slug；中文標題則用日期產生 */
function makeSlug(title) {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/[\s-]+/g, '-')
  if (ascii.length >= 3) return ascii.slice(0, 60)
  const d = new Date()
  return `post-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6)}`
}

export default function ArticleEdit() {
  const { id } = useParams()
  const { articles, saveArticle, deleteArticle } = useData()
  const toast = useToast()
  const navigate = useNavigate()

  const original = useMemo(() => (id ? articles.find((a) => a.id === id) : null), [id, articles])
  const [form, setForm] = useState(() => (original ? structuredClone(original) : EMPTY))
  const [errors, setErrors] = useState({})
  const [confirm, setConfirm] = useState(null)

  const isNew = !id
  const snapshot = (o) => JSON.stringify(Object.keys(EMPTY).map((k) => o?.[k]))
  const dirty = snapshot(form) !== snapshot(original ?? EMPTY)

  if (id && !original) {
    return (
      <div className="card">
        <EmptyState
          icon={FileText}
          title="找不到這篇文章"
          description="它可能已經被刪除。"
          action={
            <Link to="/articles" className="btn-dark">
              回到文章列表
            </Link>
          }
        />
      </div>
    )
  }

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest)
  }
  const bind = (key) => ({ value: form[key] ?? '', onChange: (e) => set(key)(e.target.value) })

  const save = (status) => {
    const next = { ...form, status, title: form.title.trim() }
    if (!next.slug) next.slug = makeSlug(next.title)

    const errs = {}
    if (!next.title) errs.title = '請輸入文章標題'
    if (!SLUG_RE.test(next.slug)) errs.slug = '只能使用小寫英文、數字與連字號（-）'
    else if (articles.some((a) => a.slug === next.slug && a.id !== id)) errs.slug = '這個網址已被其他文章使用'
    if (status === 'published' && !next.content) errs.content = '發布前請先撰寫文章內容'
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast(Object.values(errs)[0], 'error')
      return
    }

    setForm(next)
    const savedId = saveArticle(next)
    const msg =
      status === 'published' ? (original?.status === 'published' ? '文章已更新' : '文章已發布！') : original?.status === 'published' ? '文章已改回草稿' : '草稿已儲存'
    toast(msg)
    if (isNew) navigate(`/articles/${savedId}`, { replace: true })
  }

  const leave = () => (dirty ? setConfirm('leave') : navigate('/articles'))
  const live = original?.status === 'published'

  return (
    <div>
      {/* 頁首 */}
      <div className="sticky top-14 z-10 -mx-4 mb-6 border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={leave} className="icon-btn" aria-label="返回">
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="hidden sm:inline">文章管理 / {isNew ? '撰寫' : '編輯'}</span>
              {original && <Badge tone={ARTICLE_STATUS[original.status].tone}>{ARTICLE_STATUS[original.status].label}</Badge>}
              {dirty && <span className="whitespace-nowrap text-accent-600">尚未儲存</span>}
            </div>
            <h1 className="truncate text-lg font-bold text-navy-900">{isNew ? '撰寫新文章' : original.title || '未命名文章'}</h1>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <button type="button" className="icon-btn hover:bg-red-50 hover:text-red-600" onClick={() => setConfirm('delete')} title="刪除文章">
                <Trash2 className="size-4" />
              </button>
            )}
            <button type="button" className="btn-outline" onClick={() => save('draft')}>
              <Save className="size-4" />
              <span className="hidden sm:inline">{live ? '改為草稿' : '儲存草稿'}</span>
            </button>
            <button type="button" className="btn-primary" onClick={() => save('published')} disabled={live && !dirty}>
              {live ? <RefreshCw className="size-4" /> : <Send className="size-4" />}
              {live ? '更新文章' : '發布'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* 主要內容 */}
        <div className="min-w-0 space-y-4">
          <div>
            <textarea
              rows={1}
              className={`w-full resize-none bg-transparent text-2xl leading-snug font-bold text-navy-900 outline-none placeholder:text-slate-300 sm:text-3xl ${
                errors.title ? 'placeholder:text-red-300' : ''
              }`}
              placeholder="輸入文章標題…"
              value={form.title}
              maxLength={80}
              onChange={(e) => {
                set('title')(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = `${e.target.scrollHeight}px`
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = 'auto'
                  el.style.height = `${el.scrollHeight}px`
                }
              }}
            />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>

          <div>
            <RichEditor key={original?.id ?? 'new'} value={form.content} onChange={set('content')} />
            {errors.content && <p className="mt-1 text-xs text-red-600">{errors.content}</p>}
          </div>
        </div>

        {/* 側欄 */}
        <aside className="space-y-6">
          <Section title="發布設定">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="狀態">
                  <div className="flex h-[38px] items-center">
                    <Badge tone={ARTICLE_STATUS[form.status].tone}>{ARTICLE_STATUS[form.status].label}</Badge>
                  </div>
                </Field>
                <Field label="瀏覽次數">
                  <div className="num flex h-[38px] items-center text-sm font-semibold text-navy-900">{original ? formatNumber(original.views) : '—'}</div>
                </Field>
              </div>
              {original?.publishedAt && <p className="-mt-2 text-xs text-slate-500">發布於 {formatDate(original.publishedAt)}</p>}
              <Field label="分類">
                <Select {...bind('category')}>
                  {ARTICLE_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </Field>
              <Field label="網址代稱（Slug）" error={errors.slug} hint="留空會自動產生，只能用小寫英文、數字與 -">
                <div className={`flex overflow-hidden rounded-lg border bg-white focus-within:border-accent-500 focus-within:ring-3 focus-within:ring-accent-500/15 ${errors.slug ? 'border-red-400' : 'border-line'}`}>
                  <span className="flex items-center border-r border-line bg-slate-50 px-2.5 text-xs text-slate-400">/blog/</span>
                  <input
                    className="min-w-0 flex-1 px-2.5 py-2 text-sm outline-none"
                    placeholder="used-car-guide"
                    value={form.slug}
                    onChange={(e) => set('slug')(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  />
                  <button type="button" className="px-2.5 text-slate-400 hover:text-accent-600" title="依標題產生" onClick={() => set('slug')(makeSlug(form.title))}>
                    <RefreshCw className="size-3.5" />
                  </button>
                </div>
              </Field>
            </div>
          </Section>

          <Section title="封面圖片">
            <SingleImageUpload value={form.cover} onChange={set('cover')} label="上傳封面" hint="建議 1200×630，上傳時自動壓縮" />
          </Section>

          <Section title="文章摘要" aside={<span className="num text-xs text-slate-400">{form.excerpt.length}/120</span>}>
            <textarea className="input min-h-24 resize-y leading-6" maxLength={120} placeholder="用一兩句話介紹這篇文章，會顯示在前台列表。" {...bind('excerpt')} />
          </Section>

          <Section
            title={
              <span className="flex items-center gap-2">
                <Globe className="size-4 text-accent-500" />
                SEO 設定
              </span>
            }
            description="控制文章在 Google 搜尋結果的呈現方式"
          >
            <div className="space-y-4">
              <SeoPreview article={{ ...form, publishedAt: original?.publishedAt }} />
              <Field label="SEO 標題">
                <input className="input" placeholder={form.title ? `${form.title}｜MOTORBASE` : '預設使用文章標題'} {...bind('seoTitle')} />
                <LengthMeter value={form.seoTitle} max={SEO_LIMITS.title} min={30} />
              </Field>
              <Field label="SEO 描述">
                <textarea className="input min-h-24 resize-y leading-6" placeholder="預設使用文章摘要" {...bind('seoDescription')} />
                <LengthMeter value={form.seoDescription} max={SEO_LIMITS.description} min={80} />
              </Field>
            </div>
          </Section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        title="確定要刪除這篇文章嗎？"
        message={
          <>
            <span className="font-medium text-navy-900">「{original?.title}」</span>將被永久刪除，此操作無法復原。
          </>
        }
        onConfirm={() => {
          deleteArticle(original.id)
          toast('文章已刪除')
          navigate('/articles', { replace: true })
        }}
      />
      <ConfirmDialog
        open={confirm === 'leave'}
        onClose={() => setConfirm(null)}
        title="放棄尚未儲存的變更？"
        message="離開後，這次編輯的內容將不會被保存。"
        confirmText="放棄變更"
        onConfirm={() => navigate('/articles')}
      />
    </div>
  )
}
