export async function readApiResponse(response) {
  const body = await response.text()
  let data = {}
  if (body) {
    try { data = JSON.parse(body) }
    catch { throw new Error(`The API returned an invalid response (HTTP ${response.status}).`) }
  }
  if (!response.ok) throw new Error(data.error || `API request failed (HTTP ${response.status}).`)
  if (!body) throw new Error(`The API returned an empty response (HTTP ${response.status}).`)
  return data
}
