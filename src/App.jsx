import { useState } from 'react'
import logo from './assets/logo2-icon.png'
import warriorFront from './assets/image1.png'
import warriorBack from './assets/image2.png'
import warriorModel from './assets/fantasy_warrior.fbx'

const views = [
  { label: 'Front view', image: warriorFront },
  { label: 'Back view', image: warriorBack },
]

function Arrow({ diagonal = false }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="arrow-icon">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : <path d="M3 10h13m-5-5 5 5-5 5" />}
    </svg>
  )
}

function App() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeView, setActiveView] = useState(0)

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
        <div className="model-grid">
          <article className="model-card">
            <button className="model-preview" type="button" onClick={() => { setActiveView(0); setIsOpen(true) }} aria-label="Inspect Fantasy Warrior model">
              <span className="preview-index">CHARACTER&nbsp; / &nbsp;001</span>
              <img src={warriorFront} alt="Front view of the Fantasy Warrior 3D model" />
              <span className="preview-action">Inspect model <Arrow diagonal /></span>
            </button>
            <div className="model-info">
              <div className="model-title-row"><div><p className="model-category">FANTASY / CHARACTER</p><h3>Fantasy Warrior</h3></div><span className="model-number">No. 001</span></div>
              <p className="model-description">A battle-ready warrior with a weathered axe, shield, and detailed armor. Explore front and back views in the model details.</p>
              <div className="model-meta"><span>FBX</span><span>3D character</span></div>
              <div className="model-actions"><button className="details-button" type="button" onClick={() => { setActiveView(0); setIsOpen(true) }}>View details <Arrow /></button><a className="download-button" href={warriorModel} download="ptovox-fantasy-warrior.fbx">Download model <Arrow diagonal /></a></div>
            </div>
          </article>
        </div>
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
            <div className="modal-art-frame"><span className="modal-art-label">FANTASY WARRIOR&nbsp; / &nbsp;{views[activeView].label.toUpperCase()}</span><img src={views[activeView].image} alt={`${views[activeView].label} of Fantasy Warrior`} /></div>
            <div className="view-switcher" aria-label="Preview views">{views.map((view, index) => <button key={view.label} type="button" className={activeView === index ? 'active' : ''} onClick={() => setActiveView(index)} aria-pressed={activeView === index}><img src={view.image} alt="" /><span>{view.label}</span></button>)}</div>
          </div>
          <div className="modal-details"><p className="model-category">FANTASY / CHARACTER&nbsp;&nbsp; · &nbsp;&nbsp;NO. 001</p><h2 id="modal-title">Fantasy<br /><em>Warrior</em></h2><p className="modal-description">A detailed fantasy character model, equipped with an axe, shield, and layered armor. Use the view selector to inspect the front and back previews.</p><div className="detail-divider" /><p className="detail-label">FILE DETAILS</p><dl className="detail-list"><div><dt>Format</dt><dd>FBX</dd></div><div><dt>Asset type</dt><dd>3D character model</dd></div><div><dt>Preview views</dt><dd>Front and back</dd></div></dl><div className="modal-actions"><a className="download-button" href={warriorModel} download="vertex-ptovox-fantasy-warrior.fbx">Download FBX <Arrow diagonal /></a></div></div>
        </section>
      </div>}
    </main>
  )
}

export default App
