import { useRef, useState } from 'react'

const MODEL_FORMATS = '.glb,.gltf,.fbx,.obj,.stl,.dae,.ply,.3ds,.blend,.usd,.usdz'

export default function AdminPage({ onPublish, onCancel, models = [], onDelete }) {
  const modelInput = useRef(null)
  const previewInput = useRef(null)
  const [modelFile, setModelFile] = useState(null)
  const [previewFile, setPreviewFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [notice, setNotice] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  function choosePreview(file) {
    if (!file) return
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!modelFile && !editing?.fileUrl) { setNotice('Choose a 3D model file to continue.'); return }
    onPublish({
      id: editing?.id || `upload-${Date.now()}`,
      name: String(data.get('name')).trim(),
      category: String(data.get('category')).trim() || '3D MODEL',
      type: String(data.get('type')).trim() || '3D asset',
      description: String(data.get('description')).trim(),
      format: modelFile ? modelFile.name.split('.').pop().toUpperCase() : editing.format,
      fileName: modelFile?.name || editing.fileName,
      fileUrl: modelFile ? URL.createObjectURL(modelFile) : editing.fileUrl,
      preview: previewUrl || editing?.preview || '',
      previewName: previewFile?.name || '',
    })
  }

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="admin-brand" href="/">PTOVOX <span>STUDIO</span></a><button className="admin-back" type="button" onClick={onCancel}>← &nbsp; Back to library</button></header>
    <section className="admin-content">
      {!showForm && <>
        <p className="eyebrow"><span className="eyebrow-line" /> CONTENT MANAGEMENT</p>
        <div className="admin-heading"><div><h1>Model <em>library.</em></h1><p>Manage the models published to your public library.</p></div><button className="admin-publish" type="button" onClick={() => { setEditing(null); setName(''); setCategory(''); setModelFile(null); setPreviewFile(null); setPreviewUrl(''); setShowForm(true) }}>Add a model <span>＋</span></button></div>
        <div className="admin-list">
          {models.map(model => <article className="admin-list-card" key={model.id}><div className="admin-list-thumb">{model.preview ? <img src={model.preview} alt="" /> : <span>3D</span>}</div><div className="admin-list-info"><small>{model.category} · {model.format}</small><strong>{model.name}</strong><span>{model.fileName}</span></div><div className="admin-list-actions"><button type="button" onClick={() => { setEditing(model); setName(model.name); setCategory(model.category); setPreviewUrl(model.preview || ''); setShowForm(true) }}>Edit</button><button type="button" className="admin-delete" onClick={() => onDelete(model.id)}>Delete</button></div></article>)}
          {!models.length && <div className="admin-empty">No models have been added yet. Add a model to see it here.</div>}
        </div>
      </>}
      {showForm && <>
      <p className="eyebrow"><span className="eyebrow-line" /> CONTENT MANAGEMENT</p>
      <div className="admin-heading"><div><h1>{editing ? <>Edit <em>model.</em></> : <>Add a <em>3D model.</em></>} </h1><p>Fill in the asset details and upload its files. The published model appears in the library.</p></div><span className="admin-step">{editing ? 'EDIT ASSET' : 'NEW ASSET&nbsp; / &nbsp;001'}</span></div>
      <button className="admin-cancel-edit" type="button" onClick={() => { setShowForm(false); setEditing(null) }}>← &nbsp; Back to model list</button>
      <form className="admin-form" onSubmit={submit}>
        <div className="admin-form-main">
          <section className="admin-panel"><div className="admin-panel-heading"><span>01</span><div><h2>Model details</h2><p>Give your asset a clear name and description.</p></div></div>
            <label className="admin-field">Model name <b>*</b><input name="name" placeholder="e.g. Ember Guardian" value={name} onChange={event => setName(event.target.value)} required maxLength="70" /></label>
            <div className="admin-field-row"><label className="admin-field">Category<input name="category" placeholder="e.g. FANTASY / CHARACTER" value={category} onChange={event => setCategory(event.target.value)} maxLength="50" /></label><label className="admin-field">Asset type<select name="type" defaultValue="3D character"><option>3D character</option><option>3D weapon</option><option>3D prop</option><option>3D environment</option><option>Other 3D asset</option></select></label></div>
            <label className="admin-field">Description<textarea name="description" rows="4" placeholder="Describe the model and what makes it special…" maxLength="500" /></label>
          </section>
          <section className="admin-panel"><div className="admin-panel-heading"><span>02</span><div><h2>Upload files</h2><p>Choose a 3D model and an optional image preview.</p></div></div>
            <div className="admin-upload-row"><div className="admin-upload-copy"><strong>3D model file <b>*</b></strong><small>GLB, GLTF, FBX, OBJ, STL, DAE, PLY, 3DS, BLEND, USD</small>{modelFile && <span className="admin-file-name">✓ &nbsp;{modelFile.name} · {(modelFile.size / 1024 / 1024).toFixed(1)} MB</span>}</div><input ref={modelInput} type="file" accept={MODEL_FORMATS} hidden onChange={e => { setModelFile(e.target.files?.[0] || null); setNotice('') }} /><button className="admin-choose" type="button" onClick={() => modelInput.current?.click()}>{modelFile ? 'Replace file' : 'Choose file'}</button></div>
            <div className="admin-upload-row"><div className="admin-upload-copy"><strong>Preview image <span>(optional)</span></strong><small>PNG, JPG, WEBP · recommended for the library card</small>{previewFile && <span className="admin-file-name">✓ &nbsp;{previewFile.name}</span>}</div><input ref={previewInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => choosePreview(e.target.files?.[0])} /><button className="admin-choose" type="button" onClick={() => previewInput.current?.click()}>{previewFile ? 'Replace image' : 'Choose image'}</button></div>
            {previewUrl && <div className="admin-image-preview"><img src={previewUrl} alt="Selected model preview" /><button type="button" onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(''); setPreviewFile(null) }}>Remove preview</button></div>}
            {notice && <p className="admin-notice" role="alert">{notice}</p>}
          </section>
        </div>
        <aside className="admin-side"><div className="admin-preview-card"><p className="admin-preview-label">LIBRARY CARD PREVIEW</p><div className="admin-preview-image">{previewUrl ? <img src={previewUrl} alt="" /> : <span>YOUR MODEL<br />PREVIEW</span>}</div><div className="admin-preview-info"><small>{(category || '3D MODEL').toUpperCase()}</small><strong>{name || 'Model name'}</strong><span>{modelFile ? modelFile.name.split('.').pop().toUpperCase() : 'FORMAT'} &nbsp; · &nbsp; 3D asset</span></div></div><p className="admin-tip">Use a preview image to help visitors recognize your model at a glance.</p></aside>
        <div className="admin-submit-row"><span>Fields marked <b>*</b> are required.</span><button className="admin-publish" type="submit">Publish model <span>↗</span></button></div>
      </form>
      </>}
    </section>
  </main>
}
