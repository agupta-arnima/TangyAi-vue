import { createServer, request, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ViteDevServer } from 'vite'
import { localAdminPlugin, productData } from './local-admin'

let server: Server
let port: number

beforeAll(async () => {
  let handler: (request: IncomingMessage, response: ServerResponse) => void
  server = createServer((incoming, response) => {
    incoming.url = incoming.url?.replace(/^\/__local-admin/, '')
    handler(incoming, response)
  })
  const vite = { httpServer: server, middlewares: { use: (_path: string, middleware: typeof handler) => { handler = middleware } } } as unknown as ViteDevServer
  const configure = localAdminPlugin(process.cwd(), undefined, undefined, false).configureServer
  if (typeof configure !== 'function') throw new Error('Missing local admin middleware')
  configure(vite)
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing test server address')
  port = address.port
})

afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
})

function send(headers: Record<string, string>, method = 'GET'): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const outgoing = request({ host: '127.0.0.1', port, path: '/__local-admin/status', method, headers }, response => {
      let body = ''
      response.on('data', chunk => { body += chunk })
      response.on('end', () => resolve({ status: response.statusCode || 0, body }))
    })
    outgoing.on('error', reject)
    outgoing.end()
  })
}

describe('local admin endpoint', () => {
  it('rejects missing headers, foreign origins, and forged hosts', async () => {
    expect((await send({})).status).toBe(403)
    expect((await send({ 'x-tangi-admin': '1', origin: 'https://example.com' })).status).toBe(403)
    expect((await send({ 'x-tangi-admin': '1', host: `example.com:${port}` })).status).toBe(403)
  })

  it('rejects writes without a same-origin header', async () => {
    expect((await send({ 'x-tangi-admin': '1' }, 'POST')).status).toBe(403)
  })

  it('reports management unavailable without a service account', async () => {
    const response = await send({ 'x-tangi-admin': '1' })
    expect(response.status).toBe(200)
    expect(JSON.parse(response.body).available).toBe(false)
  })
})

describe('product badge validation', () => {
  const product = { name: 'Soup', description: 'Warm soup', price: 6, categoryId: 'food', imageUrl: '' }

  it('trims the badge text', () => {
    expect(productData({ ...product, badge: '  Best Seller  ' }).badge).toBe('Best Seller')
  })

  it('treats a missing badge as no badge', () => {
    expect(productData(product).badge).toBe('')
  })

  it('rejects a badge that is not text', () => {
    expect(() => productData({ ...product, badge: 5 })).toThrow('Please check the form fields.')
  })

  it('rejects a badge longer than 30 characters', () => {
    expect(() => productData({ ...product, badge: 'x'.repeat(31) })).toThrow('Please check the form fields.')
  })
})