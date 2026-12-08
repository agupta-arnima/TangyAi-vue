import { readFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { cert, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import type { Plugin, ViteDevServer } from 'vite'

type Data = Record<string, unknown>

function send(response: ServerResponse, status: number, data: Data) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  response.end(JSON.stringify(data))
}

function localRequest(request: IncomingMessage, server: ViteDevServer): boolean {
  const address = server.httpServer?.address()
  if (!address || typeof address === 'string') return false
  const remote = request.socket.remoteAddress
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote || '')) return false
  const host = request.headers.host
  if (host !== `127.0.0.1:${address.port}` && host !== `localhost:${address.port}`) return false
  if (request.headers['x-tangi-admin'] !== '1') return false
  if (request.headers.origin && request.headers.origin !== `http://${host}`) return false
  if (request.method !== 'GET' && request.headers.origin !== `http://${host}`) return false
  if (request.headers['sec-fetch-site'] && request.headers['sec-fetch-site'] !== 'same-origin') return false
  return true
}

async function body(request: IncomingMessage): Promise<Data> {
  let text = ''
  for await (const chunk of request) {
    text += chunk.toString()
    if (text.length > 16384) throw new Error('Request is too large.')
  }
  const data: unknown = JSON.parse(text)
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid request.')
  return data as Data
}

function documentId(value: unknown): string {
  if (typeof value !== 'string' || !value || value.length > 1500 || value.includes('/') || value === '.' || value === '..') throw new Error('Invalid document ID.')
  return value
}

function text(value: unknown, required: boolean, maximum: number): string {
  if (typeof value !== 'string' || value.length > maximum || (required && !value.trim())) throw new Error('Please check the form fields.')
  return value.trim()
}

function categoryData(data: Data) {
  return { name: text(data.name, true, 120), description: text(data.description, false, 5000) }
}

export function productData(data: Data) {
  const imageUrl = text(data.imageUrl, false, 2048)
  if (imageUrl) {
    let url: URL
    try { url = new URL(imageUrl) } catch { throw new Error('Enter a valid image URL.') }
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Enter a valid image URL.')
  }
  if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price < 0) throw new Error('Enter a valid non-negative price.')
  return { name: text(data.name, true, 120), description: text(data.description, true, 5000), price: data.price, categoryId: documentId(data.categoryId), imageUrl, badge: text(data.badge ?? '', false, 30) }
}

export function localAdminPlugin(root: string, credentialPath: string | undefined, projectId: string | undefined, emulator: boolean): Plugin {
  let database: Firestore | undefined
  let configurationError = 'Local management is not configured.'
  if (credentialPath && !emulator) {
    try {
      const path = resolve(root, credentialPath)
      const fromRoot = relative(root, path)
      if (!fromRoot.startsWith('..') && !isAbsolute(fromRoot)) throw new Error('The service account must be outside the project directory.')
      const account = JSON.parse(readFileSync(path, 'utf8')) as ServiceAccount & { project_id?: string }
      if (!projectId || account.project_id !== projectId) throw new Error('The service account project does not match the application project.')
      if (process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Unset FIRESTORE_EMULATOR_HOST before using live management.')
      const existing = getApps().find(item => item.name === 'tangi-local-admin')
      if (existing && existing.options.projectId !== projectId) throw new Error('Restart the local server after changing Firebase projects.')
      const app = existing ?? initializeApp({ credential: cert(account), projectId }, 'tangi-local-admin')
      database = getFirestore(app)
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : ''
      const known = ['The service account must be outside the project directory.', 'The service account project does not match the application project.', 'Unset FIRESTORE_EMULATOR_HOST before using live management.', 'Restart the local server after changing Firebase projects.']
      configurationError = known.includes(message) ? message : 'Could not load the local service account. Check the server configuration.'
    }
  }
  return {
    name: 'tangi-local-admin',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__local-admin', async (request, response) => {
        if (!localRequest(request, server)) return send(response, 403, { error: 'Local management request rejected.' })
        const path = new URL(request.url || '/', 'http://localhost').pathname.split('/').filter(Boolean)
        if (request.method === 'GET' && path.length === 1 && path[0] === 'status') return send(response, 200, { available: !!database, error: database ? '' : configurationError })
        if (!database) return send(response, 503, { error: configurationError })
        try {
          const [collection, rawId] = path
          if (!['categories', 'products'].includes(collection || '') || path.length > 2) return send(response, 404, { error: 'Not found.' })
          const reference = database.collection(collection!)
          const id = rawId ? documentId(decodeURIComponent(rawId)) : undefined
          if (request.method === 'POST' && !id) {
            const data = await body(request)
            if (collection === 'categories') await reference.add(categoryData(data))
            else {
              const product = productData(data)
              const target = reference.doc()
              await database.runTransaction(async transaction => {
                const category = await transaction.get(database!.collection('categories').doc(product.categoryId))
                if (!category.exists) throw new Error('Select an existing category.')
                transaction.create(target, product)
              })
            }
          } else if (request.method === 'PUT' && id) {
            const data = await body(request)
            if (collection === 'categories') await reference.doc(id).update(categoryData(data))
            else {
              const product = productData(data)
              await database.runTransaction(async transaction => {
                const category = await transaction.get(database!.collection('categories').doc(product.categoryId))
                if (!category.exists) throw new Error('Select an existing category.')
                transaction.update(reference.doc(id), product)
              })
            }
          } else if (request.method === 'DELETE' && id) {
            if (collection === 'products') await reference.doc(id).delete()
            else await database.runTransaction(async transaction => {
              const category = await transaction.get(reference.doc(id))
              if (!category.exists) throw new Error('Category not found.')
              const assigned = await transaction.get(database!.collection('products').where('categoryId', '==', id).limit(1))
              if (!assigned.empty) throw new Error('Move or delete products in this category before deleting it.')
              transaction.delete(reference.doc(id))
            })
          } else return send(response, 405, { error: 'Method not allowed.' })
          return send(response, 200, { ok: true })
        } catch (reason) {
          const message = reason instanceof Error ? reason.message : ''
          const known = ['Please check the form fields.', 'Enter a valid image URL.', 'Enter a valid non-negative price.', 'Invalid document ID.', 'Select an existing category.', 'Move or delete products in this category before deleting it.', 'Category not found.', 'Request is too large.']
          return send(response, 400, { error: known.includes(message) ? message : 'Could not complete the request. Check the local server and try again.' })
        }
      })
    },
  }
}