import { useState } from 'react'
import logo from '../assets/logo2-icon.png'

function formatSize(size) {
  if (!size) return 'Not specified'
  const value = Number(size)
  return value >= 1024 * 1024 * 1024
    ? `${(value / (1024 * 1024 * 1024)).toFixed(1)} GB`
    : `${(value / (1024 * 1024)).toFixed(1)} MB`
}

export default function ModelDetailPage({ model, loading = false, error = '', onBack }) {
  const [activeImage, setActiveImage] = useState(0)

  if (!model) return <main className="detail-page-shell">
    <header className="detail-page-topbar"><a className="brand" href="/" onClick={event => { event.preventDefault(); onBack() }}><img src={logo} alt="" /><span className="brand-wordmark">Ptovox</span></a></header>
    <section className="detail-not-found"><p className="eyebrow">MODEL LIBRARY</p><h1>{loading ? 'Loading model…' : 'Model unavailable.'}</h1><p>{error || 'This model may have been removed or is not published.'}</p><button className="detail-back-button" type="button" onClick={onBack}>← &nbsp; Back to library</button></section>
  </main>

  const gallery = model.gallery?.length
    ? model.gallery
    : model.preview ? [{ label: 'Preview', image: model.preview }] : []
  const currentImage = gallery[activeImage]?.image || model.preview
  const fileUrl = model.fileUrl || model.file
  const fileName = model.fileName || model.name

  return <main className="detail-page-shell">
    <header className="detail-page-topbar">
      <a className="brand" href="/" onClick={event => { event.preventDefault(); onBack() }}><img src={logo} alt="" /><span className="brand-wordmark">Ptovox</span></a>
      <button className="detail-back-button" type="button" onClick={onBack}>← &nbsp; Back to models</button>
    </header>
    <div className="detail-page-breadcrumb"><a href="/" onClick={event => { event.preventDefault(); onBack() }}>Library</a><span>/</span><span>{model.name}</span></div>
    <section className="detail-page-content">
      <div className="detail-page-gallery">
        <div className="detail-page-image">{currentImage ? <img src={currentImage} alt={`${model.name} model preview`} /> : <span className="detail-image-placeholder">3D MODEL</span>}<span className="detail-image-tag">{model.format} ASSET</span></div>
        {gallery.length > 1 && <div className="detail-page-thumbnails">{gallery.map((view, index) => <button key={`${view.label}-${index}`} className={index === activeImage ? 'active' : ''} type="button" onClick={() => setActiveImage(index)}><img src={view.image} alt="" /><span>{view.label}</span></button>)}</div>}
      </div>
      <article className="detail-page-info">
        <p className="detail-category-label">{model.category || '3D MODEL'}</p>
        <h1>{model.name}</h1>
        <p className="detail-page-description">{model.description || 'A 3D asset ready to explore and download.'}</p>
        <div className="detail-page-pills"><span>{model.format}</span><span>{model.type || '3D asset'}</span><span>Free download</span></div>
        <div className="detail-page-divider" />
        <h2>Model details</h2>
        <dl className="detail-page-specs"><div><dt>File format</dt><dd>{model.format}</dd></div><div><dt>File size</dt><dd>{formatSize(model.fileSize)}</dd></div><div><dt>Asset type</dt><dd>{model.type || '3D asset'}</dd></div><div><dt>Preview views</dt><dd>{gallery.length || 1}</dd></div></dl>
        {fileUrl ? <a className="detail-page-download" href={fileUrl} download={fileName}>Download {model.format} <span>↗</span></a> : <p className="detail-page-description">Download is not available for this asset.</p>}
        <p className="detail-page-note">Free for your next creative project.</p>
      </article>
    </section>
  </main>
}
