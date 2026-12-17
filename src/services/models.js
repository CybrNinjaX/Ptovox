import { readApiResponse } from '../api.js'

export async function getModels() {
  return readApiResponse(await fetch('/api/models'))
}

export async function getModel(id) {
  return readApiResponse(await fetch(`/api/models/${encodeURIComponent(id)}`))
}

export async function saveModel(model) {
  const form = new FormData()
  form.append('name', model.name)
  form.append('category', model.category)
  form.append('type', model.type)
  form.append('description', model.description)
  if (model.modelFile) form.append('model', model.modelFile)
  if (model.previewFile) form.append('preview', model.previewFile)

  const editing = !String(model.id).startsWith('upload-')
  const response = await fetch(editing ? `/api/models/${encodeURIComponent(model.id)}` : '/api/models', {
    method: editing ? 'PUT' : 'POST',
    body: form,
  })
  return readApiResponse(response)
}

export async function deleteModel(id) {
  const response = await fetch(`/api/models/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (response.status === 204) return
  await readApiResponse(response)
}
