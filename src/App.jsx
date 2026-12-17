import { useEffect, useRef, useState } from 'react'
import logo from './assets/logo2-icon.png'
import warriorFront from './assets/image1.png'
import warriorBack from './assets/image2.png'
import warriorModel from './assets/fantasy_warrior.fbx'
import pokerModel from './assets/blue_poker.fbx'
import pokerFront from './assets/gun-cutout.png'
import pokerTop from './assets/gun1-cutout.png'
import oakyFront from './assets/armer-f.png'
import oakyBack from './assets/armer-b.png'
import oakyModel from './assets/armer.fbx'
import samuraiModel from './assets/samurai.glb?url'
import samuraiPreview from './assets/samurai.png'
import katanaModel from './assets/Katana.glb?url'
import katanaPreview from './assets/Katana.png'
import ffModel from './assets/ff.obj?url'
import ffPreview from './assets/ff.png'
import homeModel from './assets/home.obj?url'
import homePreview from './assets/home.png'
import AdminPage from './components/AdminPage.jsx'
import { readApiResponse } from './api.js'

const views = [
  { label: 'Front view', image: warriorFront },
  { label: 'Back view', image: warriorBack },
]
const pokerViews = [
  { label: 'Side view', image: pokerFront },
  { label: 'Top view', image: pokerTop },
]
const oakyViews = [
  { label: 'Front view', image: oakyFront },
  { label: 'Back view', image: oakyBack },
]
const samuraiViews = [{ label: 'Preview', image: samuraiPreview }]
const katanaViews = [{ label: 'Preview', image: katanaPreview }]
const ffViews = [{ label: 'Preview', image: ffPreview }]
const homeViews = [{ label: 'Preview', image: homePreview }]

function Arrow({ diagonal = false }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="arrow-icon">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : <path d="M3 10h13m-5-5 5 5-5 5" />}
    </svg>
  )
}

function App() {
  const [adminMode, setAdminMode] = useState(window.location.pathname === '/admin')
  const [uploadedModels, setUploadedModels] = useState([])
  const [apiError, setApiError] = useState('')
  const [searchText, setSearchText] = useState('')
  const [formatFilter, setFormatFilter] = useState('All formats')
  const [visibleCount, setVisibleCount] = useState(3)
  const [matchingCount, setMatchingCount] = useState(0)
  const modelGridRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [activeView, setActiveView] = useState(0)
  const [selectedModel, setSelectedModel] = useState('warrior')

  useEffect(() => {
    fetch('/api/models')
      .then(readApiResponse)
      .then(setUploadedModels)
      .catch(error => setApiError(error instanceof TypeError
        ? 'Ptovox API is unreachable. Check that the backend is listening on port 3000.'
        : error.message || 'Could not load models from the Ptovox API.'))
  }, [])

  async function saveModel(model) {
    const data = new FormData()
    data.append('name', model.name)
    data.append('category', model.category)
    data.append('type', model.type)
    data.append('description', model.description)
    if (model.modelFile) data.append('model', model.modelFile)
    if (model.previewFile) data.append('preview', model.previewFile)
    const editing = !String(model.id).startsWith('upload-')
    let response
    try { response = await fetch(editing ? `/api/models/${model.id}` : '/api/models', { method: editing ? 'PUT' : 'POST', body: data }) }
    catch { throw new Error('Ptovox API is unavailable. Check that the backend and database are running.') }
    const result = await readApiResponse(response)
    setUploadedModels(current => editing ? current.map(item => item.id === result.id ? result : item) : [result, ...current])
    setApiError('')
    closeAdmin()
  }

  async function deleteModel(id) {
    const response = await fetch(`/api/models/${id}`, { method: 'DELETE' })
    if (!response.ok) throw new Error('Could not delete model.')
    setUploadedModels(current => current.filter(model => model.id !== id))
  }
  const isPoker = selectedModel === 'poker'
  const isArmer = selectedModel === 'oaky'
  const isSamurai = selectedModel === 'samurai'
  const isKatana = selectedModel === 'katana'
  const isFF = selectedModel === 'ff'
  const isHome = selectedModel === 'home'
  const activeViews = isHome ? homeViews : isFF ? ffViews : isKatana ? katanaViews : isSamurai ? samuraiViews : isPoker ? pokerViews : isArmer ? oakyViews : views
  const modelName = isHome ? 'Home' : isFF ? 'FF' : isKatana ? 'Katana' : isSamurai ? 'Samurai' : isPoker ? 'Blue Poker' : isArmer ? 'Armer' : 'Fantasy Warrior'
  const modelFile = isHome ? homeModel : isFF ? ffModel : isKatana ? katanaModel : isSamurai ? samuraiModel : isPoker ? pokerModel : isArmer ? oakyModel : warriorModel

  useEffect(() => {
    const cards = Array.from(modelGridRef.current?.querySelectorAll('.model-card') || [])
    const normalizedQuery = searchText.trim().toLowerCase()
    const matching = cards.filter(card => {
      const format = card.querySelector('.model-meta span')?.textContent.trim().toUpperCase()
      return card.textContent.toLowerCase().includes(normalizedQuery) && (formatFilter === 'All formats' || format === formatFilter)
    })
    setMatchingCount(matching.length)
    cards.forEach(card => { card.hidden = !matching.includes(card) || matching.indexOf(card) >= visibleCount })
  }, [searchText, formatFilter, visibleCount, uploadedModels])

  function openAdmin() {
    window.history.pushState({}, '', '/admin')
    setAdminMode(true)
  }
  function closeAdmin() {
    window.history.pushState({}, '', '/')
    setAdminMode(false)
  }
  if (adminMode) return <AdminPage models={uploadedModels} onCancel={closeAdmin} onDelete={deleteModel} onPublish={saveModel} />

  return (
    <main className="site-shell" id="top">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Vertex Ptovox home">
          <img src={logo} alt="Vertex Ptovox icon" />
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a href="#models">3D models</a>
          <a href="#about">About</a>
        </nav>
        <div className="contact-actions">
          <button className="admin-nav-button" type="button" onClick={openAdmin}>Admin <span>↗</span></button>
          <a className="contact-link" href="mailto:rahul63794@gmail.com">Email <Arrow diagonal /></a>
          <a className="contact-link" href="https://wa.me/918754547409" target="_blank" rel="noreferrer">WhatsApp <Arrow diagonal /></a>
        </div>
      </header>

      <section className="intro" id="about">
        <p className="eyebrow"><span className="eyebrow-line" /> Ptovox · Digital model studio</p>
        <h1>Built for worlds<br /><em>you imagine.</em></h1>
        <p className="intro-copy">Explore character models made for artists, creators, and curious minds. Preview each piece, inspect the details, and take it into your next project.</p>
        <a className="text-link" href="#models">Browse the models <Arrow /></a>
        <div className="intro-orbit" aria-hidden="true"><span>VP</span><i /><i /><i /></div>
      </section>

      <section className="collection-section" id="models">
        <div className="section-heading">
          <div><p className="eyebrow"><span className="eyebrow-line" /> The library</p><h2>3D models</h2></div>
          <p className="section-note">A growing collection of digital characters<br />ready to explore and download.</p>
        </div>
        <div className="library-tools"><label className="library-search"><span aria-hidden="true">⌕</span><input type="search" value={searchText} onChange={event => { setSearchText(event.target.value); setVisibleCount(3) }} placeholder="Search models…" aria-label="Search models" /></label><label className="library-filter"><span>Format</span><select value={formatFilter} onChange={event => { setFormatFilter(event.target.value); setVisibleCount(3) }} aria-label="Filter by file format"><option>All formats</option><option>FBX</option><option>GLB</option><option>OBJ</option></select></label><span className="library-count">{matchingCount} {matchingCount === 1 ? 'model' : 'models'}</span></div>
        {apiError && <p className="library-empty" role="status">{apiError}</p>}
        <div className="model-grid" ref={modelGridRef}>
          {uploadedModels.map(model => <article className="model-card" key={model.id}>
            <div className="model-preview uploaded-preview">
              <span className="preview-index">{model.category}&nbsp; / &nbsp;NEW</span>
              {model.preview ? <img src={model.preview} alt={`${model.name} preview`} /> : <span className="uploaded-placeholder">3D<br />MODEL</span>}
              <span className="preview-action">{model.format} model <Arrow diagonal /></span>
            </div>
            <div className="model-info"><div className="model-title-row"><div><p className="model-category">{model.category}</p><h3>{model.name}</h3></div><span className="model-number">New</span></div>
              <p className="model-description">{model.description || `A ${model.type.toLowerCase()} available to preview and download.`}</p><div className="model-meta"><span>{model.format}</span><span>{model.type}</span></div>
              <div className="model-actions"><span className="uploaded-added">JUST ADDED</span><a className="download-button" href={model.fileUrl} download={model.fileName}>Download model <Arrow diagonal /></a></div>
            </div>
          </article>)}
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setSelectedModel('warrior'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect Fantasy Warrior model">
              <span className="preview-index">CHARACTER&nbsp; / &nbsp;001</span>
              <img src={warriorFront} alt="Front view of the Fantasy Warrior 3D model" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">FANTASY / CHARACTER</p><h3>Fantasy Warrior</h3></div><span className="model-number">No. 001</span></div>
              <p className="model-description">A battle-ready warrior with a weathered axe, shield, and detailed armor. Explore front and back views in the model details.</p>
              <div className="model-meta"><span>FBX</span><span>3D character</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('warrior'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={warriorModel} download="ptovox-fantasy-warrior.fbx">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setSelectedModel('oaky'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect Armer model">
              <span className="preview-index">CHARACTER&nbsp; / &nbsp;003</span>
              <img src={oakyFront} alt="Front view of the Armer 3D model" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">CHARACTER / ARMOR</p><h3>Armer</h3></div><span className="model-number">No. 003</span></div>
              <p className="model-description">Meet Armer, a detailed armored character. Explore the front and back reference views or download the 3D model.</p>
              <div className="model-meta"><span>FBX</span><span>3D character</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('oaky'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={oakyModel} download="ptovox-armer.fbx">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
          <article className="model-card">
            <button className="model-preview poker-preview" type="button" onClick={() => { setSelectedModel('poker'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect Blue Poker model">
              <span className="preview-index">WEAPON&nbsp; / &nbsp;002</span>
              <img src={pokerFront} alt="Blue Poker sci-fi weapon, side view" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">SCI-FI / WEAPON</p><h3>Blue Poker</h3></div><span className="model-number">No. 002</span></div>
              <p className="model-description">A sharp, angular sci-fi rifle with an electric blue finish. Open the model to inspect two reference views.</p>
              <div className="model-meta"><span>FBX</span><span>3D weapon</span><span>159 MB</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('poker'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={pokerModel} download="ptovox-blue-poker.fbx">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setSelectedModel('samurai'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect Samurai model">
              <span className="preview-index">CHARACTER&nbsp; / &nbsp;004</span>
              <img src={samuraiPreview} alt="Samurai 3D model preview" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">JAPANESE / CHARACTER</p><h3>Samurai</h3></div><span className="model-number">No. 004</span></div>
              <p className="model-description">A detailed samurai character model. View the provided preview and download the 3D asset.</p>
              <div className="model-meta"><span>GLB</span><span>3D character</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('samurai'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={samuraiModel} download="ptovox-samurai.glb">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setSelectedModel('katana'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect Katana model">
              <span className="preview-index">JAPANESE&nbsp; / &nbsp;005</span>
              <img src={katanaPreview} alt="Katana 3D model preview" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">JAPANESE / WEAPON</p><h3>Katana</h3></div><span className="model-number">No. 005</span></div>
              <p className="model-description">A Japanese katana model. View the provided preview and download the 3D asset.</p>
              <div className="model-meta"><span>GLB</span><span>3D weapon</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('katana'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={katanaModel} download="ptovox-katana.glb">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setSelectedModel('ff'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect FF character model">
              <span className="preview-index">CHARACTER&nbsp; / &nbsp;006</span>
              <img src={ffPreview} alt="FF character model preview" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">CHARACTER / STREETWEAR</p><h3>FF</h3></div><span className="model-number">No. 006</span></div>
              <p className="model-description">A stylized character in a red streetwear jacket. View the preview and download the OBJ model.</p>
              <div className="model-meta"><span>OBJ</span><span>3D character</span><span>168 MB</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('ff'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={ffModel} download="ptovox-ff-character.obj">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setSelectedModel('home'); setActiveView(0); setIsOpen(true) }} aria-label="Inspect Home model">
              <span className="preview-index">MODEL&nbsp; / &nbsp;007</span>
              <img src={homePreview} alt="Home model preview" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">ARCHITECTURE / HOME</p><h3>Home</h3></div><span className="model-number">No. 007</span></div>
              <p className="model-description">A 3D home model. View the provided preview and download the OBJ asset.</p>
              <div className="model-meta"><span>OBJ</span><span>3D model</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setSelectedModel('home'); setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={homeModel} download="ptovox-home.obj">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
        </div>
        {visibleCount < matchingCount && <div className="show-more-wrap"><button type="button" className="show-more-button" onClick={() => setVisibleCount(count => count + 3)}>Show more models <span>↓</span></button></div>}
        {!matchingCount && <p className="library-empty">No models match your search. Try another name or format.</p>}
      </section>

      <footer className="footer">
        <a className="footer-brand" href="#top">Ptovox</a>
        <a href="mailto:rahul63794@gmail.com">rahul63794@gmail.com</a>
        <a href="https://wa.me/918754547409" target="_blank" rel="noreferrer">WhatsApp · 8754547409</a>
        <span>© 2026 Ptovox</span>
      </footer>

      {isOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false) }}>
        <section className="model-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" type="button" onClick={() => setIsOpen(false)} aria-label="Close model details">×</button>
          <div className="modal-gallery">
            <div className={`modal-art-frame ${isPoker ? 'poker-modal-frame' : ''}`}><span className="modal-art-label">{modelName.toUpperCase()}&nbsp; / &nbsp;{activeViews[activeView].label.toUpperCase()}</span><img src={activeViews[activeView].image} alt={`${activeViews[activeView].label} of ${modelName}`} /></div>
            <div className="view-switcher" aria-label="Preview views">{activeViews.map((view, index) => <button key={view.label} type="button" className={activeView === index ? 'active' : ''} onClick={() => setActiveView(index)} aria-pressed={activeView === index}><img src={view.image} alt="" /><span>{view.label}</span></button>)}</div>
          </div>
          <div className="modal-details"><p className="model-category">{isHome ? 'ARCHITECTURE / HOME&nbsp;&nbsp; · &nbsp;&nbsp;NO. 007' : isFF ? 'CHARACTER / STREETWEAR&nbsp;&nbsp; · &nbsp;&nbsp;NO. 006' : isKatana ? 'JAPANESE / WEAPON&nbsp;&nbsp; · &nbsp;&nbsp;NO. 005' : isSamurai ? 'JAPANESE / CHARACTER&nbsp;&nbsp; · &nbsp;&nbsp;NO. 004' : isPoker ? 'SCI-FI / WEAPON&nbsp;&nbsp; · &nbsp;&nbsp;NO. 002' : isArmer ? 'CHARACTER / ARMOR&nbsp;&nbsp; · &nbsp;&nbsp;NO. 003' : 'FANTASY / CHARACTER&nbsp;&nbsp; · &nbsp;&nbsp;NO. 001'}</p><h2 id="modal-title">{isHome ? <><em>Home</em></> : isFF ? <><em>FF</em></> : isKatana || isSamurai ? <><em>{modelName}</em></> : isPoker ? <><em>Blue</em><br />Poker</> : isArmer ? <><em>Armer</em></> : <>Fantasy<br /><em>Warrior</em></>}</h2><p className="modal-description">{isHome ? 'A 3D home model. The provided image is used as its preview.' : isFF ? 'A stylized character in a red streetwear jacket. The provided image is used as its preview.' : isKatana ? 'A Japanese katana weapon model. The provided image is used as its preview.' : isSamurai ? 'A detailed samurai character model. The provided image is used as its preview.' : isPoker ? 'A sleek sci-fi weapon with a sharp silhouette, dark metal construction, and bright cyan accents. Choose either preview to inspect the model from another angle.' : isArmer ? 'A detailed armored character model. Use the view selector to inspect Armer from the front and back.' : 'A detailed fantasy character model, equipped with an axe, shield, and layered armor. Use the view selector to inspect the front and back previews.'}</p><div className="detail-divider" /><p className="detail-label">FILE DETAILS</p><dl className="detail-list"><div><dt>Format</dt><dd>{isHome || isFF ? 'OBJ' : isKatana || isSamurai ? 'GLB' : 'FBX'}</dd></div><div><dt>File size</dt><dd>{isHome || isKatana || isArmer ? 'Not specified' : isFF ? '168 MB' : isSamurai ? '20 MB' : isPoker ? '159 MB' : '76 MB'}</dd></div><div><dt>Asset type</dt><dd>{isHome ? '3D home model' : isPoker || isKatana ? '3D weapon model' : '3D character model'}</dd></div><div><dt>Preview views</dt><dd>{isHome || isFF || isKatana || isSamurai ? '1 preview' : isPoker ? 'Side and top' : 'Front and back'}</dd></div></dl><div className="modal-actions"><a className="download-button" href={modelFile} download={isHome ? 'vertex-ptovox-home.obj' : isFF ? 'vertex-ptovox-ff-character.obj' : isKatana ? 'vertex-ptovox-katana.glb' : isSamurai ? 'vertex-ptovox-samurai.glb' : isPoker ? 'vertex-ptovox-blue-poker.fbx' : isArmer ? 'vertex-ptovox-armer.fbx' : 'vertex-ptovox-fantasy-warrior.fbx'}>Download {isHome || isFF ? 'OBJ' : isKatana || isSamurai ? 'GLB' : 'FBX'} <Arrow diagonal /></a></div></div>
        </section>
      </div>}
    </main>
  )
}

export default App
