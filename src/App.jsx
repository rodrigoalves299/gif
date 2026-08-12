import { useEffect, useMemo, useRef, useState } from 'react'
import { tools as configTools } from './tools.js'

const STORAGE_KEY = 'dashboard.customTools'
const THEME_KEY = 'dashboard.theme'
const FAV_KEY = 'dashboard.favorites'
const RECENT_KEY = 'dashboard.recents'
const LOGO_KEY = 'dashboard.logos'

const MAX_RECENTS = 6

// Chave única de uma ferramenta (id para customizadas, url para as da lista base).
function keyOf(tool) {
  return tool.id || tool.url
}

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

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

// Redimensiona uma imagem enviada para 64x64 antes de guardar (economiza espaço).
function fileToLogo(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const size = 64
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        // Encaixa a imagem mantendo a proporção ("contain").
        const scale = Math.min(size / img.width, size / img.height)
        const w = img.width * scale
        const h = img.height * scale
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function ToolCard({
  tool,
  logo,
  isFav,
  onToggleFav,
  onSetLogo,
  onClearLogo,
  onRemove,
  onOpen,
}) {
  const [imgError, setImgError] = useState(false)
  const fileRef = useRef(null)
  const domain = domainOf(tool.url)
  const k = keyOf(tool)

  function pickLogo(e) {
    e.preventDefault()
    e.stopPropagation()
    fileRef.current?.click()
  }

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const dataUrl = await fileToLogo(file)
      onSetLogo(k, dataUrl)
    } catch {
      alert('Não foi possível carregar essa imagem.')
    }
  }

  return (
    <a className="card" href={tool.url} target="_blank" rel="noreferrer" onClick={() => onOpen(k)}>
      <button
        className={'card-fav' + (isFav ? ' on' : '')}
        title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onToggleFav(k)
        }}
      >
        {isFav ? '★' : '☆'}
      </button>

      <div className="card-tools">
        <button className="card-tool" title="Trocar ícone" onClick={pickLogo}>
          🖼
        </button>
        {logo && (
          <button
            className="card-tool"
            title="Remover ícone personalizado"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onClearLogo(k)
            }}
          >
            ↺
          </button>
        )}
        {tool.custom && (
          <button
            className="card-tool danger"
            title="Remover ferramenta"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onRemove(tool.id)
            }}
          >
            ×
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFile}
      />

      <div className="card-icon">
        {logo ? (
          <img src={logo} alt="" />
        ) : tool.icon ? (
          <span className="emoji">{tool.icon}</span>
        ) : !imgError && domain ? (
          <img src={faviconOf(tool.url)} alt="" onError={() => setImgError(true)} />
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

function AddModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', url: '', category: '', desc: '' })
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
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Adicionar ferramenta</h2>
        <label>
          Nome
          <input
            ref={nameRef}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ex.: Grafana"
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
            placeholder="Ex.: Monitoramento"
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
  const [customTools, setCustomTools] = useState(() => loadJSON(STORAGE_KEY, []))
  const [favorites, setFavorites] = useState(() => loadJSON(FAV_KEY, []))
  const [recents, setRecents] = useState(() => loadJSON(RECENT_KEY, {}))
  const [logos, setLogos] = useState(() => loadJSON(LOGO_KEY, {}))
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState('Todas')
  const [showAdd, setShowAdd] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark')
  const searchRef = useRef(null)

  // Persistência
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(customTools)), [customTools])
  useEffect(() => localStorage.setItem(FAV_KEY, JSON.stringify(favorites)), [favorites])
  useEffect(() => localStorage.setItem(RECENT_KEY, JSON.stringify(recents)), [recents])
  useEffect(() => localStorage.setItem(LOGO_KEY, JSON.stringify(logos)), [logos])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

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

  const grouped = useMemo(() => {
    const map = new Map()
    for (const t of filtered) {
      const c = t.category || 'Outros'
      if (!map.has(c)) map.set(c, [])
      map.get(c).push(t)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [filtered])

  const favSet = useMemo(() => new Set(favorites), [favorites])

  const favTools = useMemo(
    () => favorites.map((k) => allTools.find((t) => keyOf(t) === k)).filter(Boolean),
    [favorites, allTools],
  )

  const recentTools = useMemo(() => {
    return Object.entries(recents)
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => allTools.find((t) => keyOf(t) === k))
      .filter(Boolean)
      .slice(0, MAX_RECENTS)
  }, [recents, allTools])

  const showSpecial = activeCat === 'Todas' && !query.trim()

  // Handlers
  const toggleFav = (k) =>
    setFavorites((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]))
  const setLogo = (k, dataUrl) => setLogos((prev) => ({ ...prev, [k]: dataUrl }))
  const clearLogo = (k) =>
    setLogos((prev) => {
      const next = { ...prev }
      delete next[k]
      return next
    })
  const recordOpen = (k) => setRecents((prev) => ({ ...prev, [k]: Date.now() }))
  const removeTool = (id) => {
    setCustomTools((prev) => prev.filter((t) => t.id !== id))
    setFavorites((prev) => prev.filter((k) => k !== id))
  }
  const addTool = (tool) => setCustomTools((prev) => [...prev, tool])

  const cardProps = (t) => ({
    tool: t,
    logo: logos[keyOf(t)],
    isFav: favSet.has(keyOf(t)),
    onToggleFav: toggleFav,
    onSetLogo: setLogo,
    onClearLogo: clearLogo,
    onRemove: removeTool,
    onOpen: recordOpen,
  })

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">⚡</span>
          <span>MaelDeck</span>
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
        {showSpecial && favTools.length > 0 && (
          <section className="group">
            <h2 className="group-title">★ Favoritos</h2>
            <div className="grid">
              {favTools.map((t) => (
                <ToolCard key={'fav-' + keyOf(t)} {...cardProps(t)} />
              ))}
            </div>
          </section>
        )}

        {showSpecial && recentTools.length > 0 && (
          <section className="group">
            <h2 className="group-title">🕘 Recentes</h2>
            <div className="grid">
              {recentTools.map((t) => (
                <ToolCard key={'rec-' + keyOf(t)} {...cardProps(t)} />
              ))}
            </div>
          </section>
        )}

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
                  <ToolCard key={keyOf(t)} {...cardProps(t)} />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className="foot">
        {allTools.length} ferramentas · edite <code>src/tools.js</code> para gerenciar a lista base
      </footer>

      {showAdd && <AddModal onClose={() => setShowAdd(false)} onAdd={addTool} />}
    </div>
  )
}
