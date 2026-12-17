import { useEffect, useState } from 'react'
import logo from './assets/logo2-icon.png'
import heroCar from './assets/Red-D3D-CarDetails-Futuristic2.png'
import AdminPage from './components/AdminPage.jsx'
import ModelDetailPage from './pages/ModelDetailPage.jsx'
import { libraryModels } from './data/models.js'
import { deleteModel as removeModel, getModel, getModels, saveModel as persistModel } from './services/models.js'

function Arrow({ diagonal = false }) {
  return <svg viewBox="0 0 20 20" aria-hidden="true" className="arrow-icon">
    {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : <path d="M3 10h13m-5-5 5 5-5 5" />}
  </svg>
}

function App() {
  const [route, setRoute] = useState(window.location.pathname)
  const [uploadedModels, setUploadedModels] = useState([])
  const [apiError, setApiError] = useState('')
  const [apiLoaded, setApiLoaded] = useState(false)
  const [remoteDetail, setRemoteDetail] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [searchText, setSearchText] = useState('')
  const [formatFilter, setFormatFilter] = useState('All formats')
  const [visibleCount, setVisibleCount] = useState(6)

  useEffect(() => {
    const syncRoute = () => setRoute(window.location.pathname)
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  useEffect(() => {
    getModels()
      .then(setUploadedModels)
      .catch(error => setApiError(error instanceof TypeError
        ? 'Ptovox API is unreachable. Check that the backend is listening on port 3000.'
        : error.message || 'Could not load models from the Ptovox API.'))
      .finally(() => setApiLoaded(true))
  }, [])

  const detailMatch = route.match(/^\/models\/([^/]+)\/?$/)
  const detailId = detailMatch ? decodeURIComponent(detailMatch[1]) : ''
  const knownModel = [...libraryModels, ...uploadedModels].find(model => String(model.id) === detailId)

  useEffect(() => {
    if (!detailId || libraryModels.some(model => model.id === detailId) || uploadedModels.some(model => String(model.id) === detailId)) {
      setRemoteDetail(null)
      setDetailError('')
      return
    }
    let active = true
    setRemoteDetail(null)
    setDetailError('')
    getModel(detailId)
      .then(model => { if (active) setRemoteDetail(model) })
      .catch(error => { if (active) setDetailError(error.message || 'Could not load this model.') })
    return () => { active = false }
  }, [detailId, uploadedModels])

  function navigate(path) {
    window.history.pushState({}, '', path)
    setRoute(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function publishModel(model) {
    let saved
    try { saved = await persistModel(model) }
    catch (error) {
      if (error instanceof TypeError) throw new Error('Ptovox API is unavailable. Check the API and database connection.')
      throw error
    }
    const editing = !String(model.id).startsWith('upload-')
    setUploadedModels(current => editing
      ? current.map(item => item.id === saved.id ? saved : item)
      : [saved, ...current])
    setApiError('')
    navigate('/admins_root')
  }

  async function deleteModel(id) {
    await removeModel(id)
    setUploadedModels(current => current.filter(model => model.id !== id))
  }

  const allModels = [...uploadedModels, ...libraryModels]
  const filteredModels = allModels.filter(model =>
    `${model.name} ${model.category} ${model.type}`.toLowerCase().includes(searchText.trim().toLowerCase()) &&
    (formatFilter === 'All formats' || model.format?.toUpperCase() === formatFilter),
  )

  if (route === '/admins_root') return <AdminPage models={uploadedModels} onCancel={() => navigate('/')} onDelete={deleteModel} onPublish={publishModel} />
  if (detailMatch) return <ModelDetailPage
    model={knownModel || remoteDetail}
    loading={!knownModel && !remoteDetail && !detailError && !apiLoaded}
    error={detailError || apiError}
    onBack={() => navigate('/')}
  />

  return <main className="site-shell" id="top">
    <header className="topbar sticky top-0 z-20">
      <a className="brand" href="#top" aria-label="Ptovox home"><img src={logo} alt="" /><span className="brand-wordmark">Ptovox</span></a>
      <nav className="top-nav" aria-label="Main navigation"><a href="#models">3D models</a><a href="#about">About</a></nav>
      <div className="contact-actions">
        {/* <button className="admin-nav-button" type="button" onClick={() => navigate('/admin')}>Admin <span>↗</span></button> */}
        <a className="contact-link" href="mailto:rahul63794@gmail.com">Email <Arrow diagonal /></a><a className="contact-link" href="https://wa.me/918754547409" target="_blank" rel="noreferrer">WhatsApp <Arrow diagonal /></a></div>
    </header>

    <section className="intro" id="about">
      <p className="eyebrow"><span className="eyebrow-line" /> Ptovox · Digital model studio</p>
      <h1>Production 3D models,<br /><em>ready to download.</em></h1>
      <p className="intro-copy">Explore free 3D assets for games, animation, and creative projects. Preview every model, inspect the details, and download what you need.</p>
      <a className="text-link" href="#models">Browse the models <Arrow /></a>
      <div className="intro-feature-art" aria-hidden="true"><span className="intro-art-glow" /><img src={heroCar} alt="" /><span className="intro-art-caption">FEATURED ASSET <b>·</b> RED D3D CAR</span></div>
    </section>

    <section className="collection-section" id="models">
      <div className="section-heading"><div><p className="eyebrow"><span className="eyebrow-line" /> The library</p><h2>3D models</h2></div><p className="section-note">A growing collection of digital assets<br />ready to explore and download.</p></div>
      <div className="library-tools"><label className="library-search"><span aria-hidden="true">⌕</span><input type="search" value={searchText} onChange={event => { setSearchText(event.target.value); setVisibleCount(6) }} placeholder="Search models…" aria-label="Search models" /></label><label className="library-filter"><span>Format</span><select value={formatFilter} onChange={event => { setFormatFilter(event.target.value); setVisibleCount(6) }} aria-label="Filter by file format"><option>All formats</option><option>FBX</option><option>GLB</option><option>GLTF</option><option>OBJ</option><option>STL</option><option>BLEND</option></select></label><span className="library-count">{filteredModels.length} {filteredModels.length === 1 ? 'model' : 'models'}</span></div>
      {apiError && <p className="library-empty" role="status">Uploaded models unavailable: {apiError}</p>}
      <div className="model-grid">
        {filteredModels.slice(0, visibleCount).map(model => <article className="model-card" key={model.id}>
          <a className="model-preview" href={`/models/${encodeURIComponent(model.id)}`} onClick={event => { event.preventDefault(); navigate(`/models/${encodeURIComponent(model.id)}`) }} aria-label={`View ${model.name} details`}>
            <span className="preview-index">{model.category}&nbsp; / &nbsp;{model.id && /^[0-9a-f-]{36}$/i.test(String(model.id)) ? 'NEW' : 'ASSET'}</span>
            {model.preview ? <img src={model.preview} alt={`${model.name} preview`} /> : <span className="uploaded-placeholder">3D<br />MODEL</span>}
            <span className="preview-action">View model <Arrow diagonal /></span>
          </a>
          <div className="model-info"><div className="model-title-row"><div><p className="model-category">{model.category}</p><h3>{model.name}</h3></div><span className="model-number">{model.format}</span></div>
            <p className="model-description">{model.description || `A ${model.type?.toLowerCase() || '3D asset'} available to preview and download.`}</p>
            <div className="model-meta"><span>{model.format}</span><span>{model.type || '3D asset'}</span></div>
            <div className="model-actions"><a className="details-button" href={`/models/${encodeURIComponent(model.id)}`} onClick={event => { event.preventDefault(); navigate(`/models/${encodeURIComponent(model.id)}`) }}>Model details <Arrow /></a><a className="download-button" href={model.fileUrl} download={model.fileName}>Download <Arrow diagonal /></a></div>
          </div>
        </article>)}
      </div>
      {visibleCount < filteredModels.length && <div className="show-more-wrap"><button type="button" className="show-more-button" onClick={() => setVisibleCount(count => count + 6)}>Show more models <span>↓</span></button></div>}
      {!filteredModels.length && <p className="library-empty">No models match your search. Try another name or format.</p>}
    </section>

    <footer className="footer"><a className="footer-brand" href="#top">Ptovox</a><a href="mailto:rahul63794@gmail.com">rahul63794@gmail.com</a><a href="https://wa.me/918754547409" target="_blank" rel="noreferrer">WhatsApp · 8754547409</a><span>© 2026 Ptovox</span></footer>
  </main>
}

export default App
