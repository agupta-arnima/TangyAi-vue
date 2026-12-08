import { createSign, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const [credentialPath, action = '--inspect'] = process.argv.slice(2)
if (!credentialPath || !['--inspect', '--seed'].includes(action)) {
  throw new Error('Usage: node scripts/seed-menu.mjs <service-account-file> [--inspect|--seed]')
}

const credential = JSON.parse(await readFile(credentialPath, 'utf8'))
const root = fileURLToPath(new URL('../', import.meta.url))
const environment = loadEnv('development', root, 'VITE_')
if (!credential.project_id || credential.project_id !== environment.VITE_FIREBASE_PROJECT_ID) {
  throw new Error('The service account project does not match VITE_FIREBASE_PROJECT_ID. No data was changed.')
}
if (environment.VITE_USE_FIREBASE_EMULATOR === 'true') {
  throw new Error('The application is configured for the emulator. No live data was changed.')
}

const now = Math.floor(Date.now() / 1000)
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
const header = encode({ alg: 'RS256', typ: 'JWT' })
const claims = encode({ iss: credential.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })
const signer = createSign('RSA-SHA256')
signer.update(`${header}.${claims}`)
const assertion = `${header}.${claims}.${signer.sign(credential.private_key, 'base64url')}`
const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
})
if (!tokenResponse.ok) throw new Error(`Google authentication failed (HTTP ${tokenResponse.status}).`)
const { access_token: accessToken } = await tokenResponse.json()
const database = `projects/${credential.project_id}/databases/(default)/documents`
const api = `https://firestore.googleapis.com/v1/${database}`

async function request(path, options = {}) {
  const response = await fetch(`${api}${path}`, { ...options, headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(`Firestore request failed (HTTP ${response.status}): ${body.error?.message || response.statusText}`)
  }
  return response.json()
}

async function list(collection) {
  const documents = []
  let pageToken
  do {
    const params = new URLSearchParams({ pageSize: '300' })
    if (pageToken) params.set('pageToken', pageToken)
    const page = await request(`/${collection}?${params}`)
    documents.push(...(page.documents || []))
    pageToken = page.nextPageToken
  } while (pageToken)
  return documents
}

const categories = [
  { name: 'Entree', description: 'Main dishes and hearty favorites.' },
  { name: 'Appetizer', description: 'Small dishes to start your meal.' },
  { name: 'Desert', description: 'Sweet treats to finish your meal.' },
]
const products = [
  ['Caprese', 'Appetizer', 9, 'Fresh mozzarella, tomatoes, and basil.', 'Caprese.png'],
  ['Bruschetta', 'Appetizer', 8, 'Toasted bread topped with tomatoes and herbs.', 'Bruschetta.png'],
  ['Cacio e Pepe', 'Entree', 16, 'Pasta with pecorino cheese and black pepper.', 'Cacio_e_Pepe.png'],
  ['Cannoli', 'Desert', 7, 'Crisp pastry shells filled with sweet ricotta.', 'Cannoli.png'],
  ['Focaccia', 'Appetizer', 7, 'Italian flatbread with olive oil and herbs.', 'Focaccia.png'],
  ['Margherita Pizza', 'Entree', 15, 'Pizza with tomatoes, mozzarella, and basil.', 'Margherita_Pizza.png'],
  ['Panna Cotta', 'Desert', 8, 'Silky Italian cream dessert.', 'Panna_Cotta.png'],
  ['Pasta al Pomodoro', 'Entree', 15, 'Pasta tossed in a tomato sauce.', 'Pasta_al_Pomodoro.png'],
  ['Pesto Genovese', 'Entree', 16, 'A basil pesto classic with Italian flavors.', 'Pesto_Genovese.png'],
  ['Pesto Pizza', 'Entree', 17, 'Pizza with fragrant basil pesto.', 'Pesto_Pizza.png'],
  ['Ravioli di Spinaci', 'Entree', 17, 'Ravioli filled with spinach.', 'Ravioli_di_Spinaci.png'],
  ['Tiramisu', 'Desert', 8, 'Coffee-soaked layers with mascarpone cream.', 'Tiramisu.png'],
]
const [existingCategories, existingProducts] = await Promise.all([list('categories'), list('products')])
const normalize = value => value.trim().toLocaleLowerCase()
const nameOf = document => document.fields?.name?.stringValue || ''
const writes = []
const categoryIds = new Map()
for (const category of categories) {
  const matches = existingCategories.filter(document => normalize(nameOf(document)) === normalize(category.name))
  if (matches.length > 1) throw new Error(`Multiple existing categories named ${category.name}; no data was changed.`)
  const id = matches.length ? matches[0].name.split('/').pop() : randomUUID()
  categoryIds.set(category.name, id)
  if (!matches.length) writes.push({ update: { name: `${database}/categories/${id}`, fields: { name: { stringValue: category.name }, description: { stringValue: category.description } } }, currentDocument: { exists: false } })
}
const skipped = []
for (const [name, category, price, description, image] of products) {
  if (existingProducts.some(document => normalize(nameOf(document)) === normalize(name))) {
    skipped.push(name)
    continue
  }
  writes.push({ update: { name: `${database}/products/${randomUUID()}`, fields: {
    name: { stringValue: name }, description: { stringValue: description }, price: { doubleValue: price },
    categoryId: { stringValue: categoryIds.get(category) },
    imageUrl: { stringValue: `https://dotnetmasteryimages.blob.core.windows.net/copilot-tangyai-images/${image}` },
  } }, currentDocument: { exists: false } })
}
console.log(`Project verified. Existing categories: ${existingCategories.length}; existing products: ${existingProducts.length}.`)
console.log(`Planned: ${writes.filter(write => write.update.name.includes('/categories/')).length} categories and ${writes.filter(write => write.update.name.includes('/products/')).length} products.`)
if (skipped.length) console.log(`Existing products skipped: ${skipped.join(', ')}.`)
if (action === '--seed' && writes.length) {
  await request(':commit', { method: 'POST', body: JSON.stringify({ writes }) })
  console.log('Seed committed successfully.')
} else if (action === '--inspect') {
  console.log('Read-only inspection; no data was changed.')
} else {
  console.log('Nothing to add.')
}