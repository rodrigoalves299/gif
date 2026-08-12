import { useEffect, useMemo, useRef, useState } from 'react'
import { tools as configTools } from './tools.js'

const STORAGE_KEY = 'dashboard.customTools'
const THEME_KEY = 'dashboard.theme'

// Deriva um domínio limpo a partir da URL para exibir e buscar o favicon.
function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function faviconOf(url) {
  const domain = domainOf(url)
  return domain
    ? `https://www.google.com/s/2/favicons?domain=${domain}&sz=64`
    : ''
}

// Card individual de ferramenta. Mostra o ícone (emoji ou favicon) e o nome.
function ToolCard({ tool, onRemove }) {
  const [imgError, setImgError] = useState(false)
  const domain = domainOf(tool.url)

  return (
    <a className="card" href={tool.url} target="_blank" rel="noreferrer">
      {tool.custom && (
        <button
          className="card-remove"
          title="Remover"
          onClick={(e) => {
            e.preventDefault()
            onRemove(tool.id)
          }}
        >
          ×
        </button>
      )}
      <div className="card-icon">
        {tool.icon ? (
          <span className="emoji">{tool.icon}</span>
        ) : !imgError && domain ? (
          <img
            src={faviconOf(tool.url)}
            alt=""
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="emoji">{(tool.name[0] || '?').toUpperCase()}</span>
        )}
      </div>
      <div className="card-body">
        <div className="card-name">{tool.name}</div>
        {tool.desc && <div className="card-desc">{tool.desc}</div>}
        <div className="card-domain">{domain}</div>
      </div>
    </a>
  )
}

// Modal para adicionar uma ferramenta pela interface (salva no navegador).
function AddModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '',
    url: '',
    category: '',
    desc: '',
  })
  const nameRef = useRef(null)

  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  function submit(e) {
    e.preventDefault()
    let url = form.url.trim()
    if (!url) return
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url
    onAdd({
      id: 'custom-' + Date.now(),
      name: form.name.trim() || domainOf(url) || 'Sem nome',
      url,
      category: form.category.trim() || 'Meus links',
      desc: form.desc.trim(),
      custom: true,
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2>Adicionar ferramenta</h2>
        <label>
          Nome
          <input
            ref={nameRef}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ex.: Jira"
          />
        </label>
        <label>
          URL *
          <input
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://..."
            required
          />
        </label>
        <label>
          Categoria
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Ex.: Produtividade"
          />
        </label>
        <label>
          Descrição
          <input
            value={form.desc}
            onChange={(e) => setForm({ ...form, desc: e.target.value })}
            placeholder="Opcional"
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn primary">
            Adicionar
          </button>
        </div>
      </form>
    </div>
  )
}

export default function App() {
  const [customTools, setCustomTools] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    } catch {
      return []
    }
  })
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState('Todas')
  const [showAdd, setShowAdd] = useState(false)
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || 'dark',
  )
  const searchRef = useRef(null)

  // Persistência
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customTools))
  }, [customTools])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  // Atalho: "/" foca a busca; "Esc" limpa.
  useEffect(() => {
    function onKey(e) {
      if (e.key === '/' && document.activeElement !== searchRef.current) {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'Escape') {
        setQuery('')
        searchRef.current?.blur()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const allTools = useMemo(() => [...configTools, ...customTools], [customTools])

  const categories = useMemo(() => {
    const set = new Set(allTools.map((t) => t.category || 'Outros'))
    return ['Todas', ...[...set].sort()]
  }, [allTools])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allTools.filter((t) => {
      const catOk = activeCat === 'Todas' || t.category === activeCat
      if (!catOk) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        (t.desc || '').toLowerCase().includes(q) ||
        domainOf(t.url).toLowerCase().includes(q)
      )
    })
  }, [allTools, query, activeCat])

  // Agrupa por categoria para exibição.
  const grouped = useMemo(() => {
    const map = new Map()
    for (const t of filtered) {
      const c = t.category || 'Outros'
      if (!map.has(c)) map.set(c, [])
      map.get(c).push(t)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [filtered])

  function removeTool(id) {
    setCustomTools((prev) => prev.filter((t) => t.id !== id))
  }

  function addTool(tool) {
    setCustomTools((prev) => [...prev, tool])
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">⚡</span>
          <span>Dashboard de Ferramentas</span>
        </div>
        <div className="search-wrap">
          <input
            ref={searchRef}
            className="search"
            placeholder='Buscar ferramenta…  (aperte "/")'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="actions">
          <button
            className="btn ghost icon"
            title="Alternar tema"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="btn primary" onClick={() => setShowAdd(true)}>
            + Adicionar
          </button>
        </div>
      </header>

      <nav className="cats">
        {categories.map((c) => (
          <button
            key={c}
            className={'chip' + (activeCat === c ? ' active' : '')}
            onClick={() => setActiveCat(c)}
          >
            {c}
          </button>
        ))}
      </nav>

      <main className="content">
        {grouped.length === 0 ? (
          <div className="empty">
            <p>Nenhuma ferramenta encontrada.</p>
            <button className="btn primary" onClick={() => setShowAdd(true)}>
              + Adicionar ferramenta
            </button>
          </div>
        ) : (
          grouped.map(([cat, items]) => (
            <section key={cat} className="group">
              <h2 className="group-title">{cat}</h2>
              <div className="grid">
                {items.map((t) => (
                  <ToolCard
                    key={t.id || t.url}
                    tool={t}
                    onRemove={removeTool}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className="foot">
        {allTools.length} ferramentas · edite <code>src/tools.js</code> para
        gerenciar a lista base
      </footer>

      {showAdd && (
        <AddModal onClose={() => setShowAdd(false)} onAdd={addTool} />
      )}
    </div>
  )
}
