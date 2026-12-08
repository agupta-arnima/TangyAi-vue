import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, updateDoc, where } from 'firebase/firestore'
import { getDatabase, isEmulator } from './firebase'
import type { Category, CategoryInput, Product, ProductInput } from './types'

export async function getCategories(): Promise<Category[]> {
  const snapshot = await getDocs(collection(getDatabase(), 'categories'))
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id }) as Category).sort((a, b) => a.name.localeCompare(b.name))
}

export async function getProducts(): Promise<Product[]> {
  const snapshot = await getDocs(collection(getDatabase(), 'products'))
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id }) as Product).sort((a, b) => a.name.localeCompare(b.name))
}

export function filterProducts(products: Product[], search: string, categoryId: string): Product[] {
  const term = search.trim().toLocaleLowerCase()
  return products.filter(product => (!categoryId || product.categoryId === categoryId)
    && (!term || `${product.name} ${product.description}`.toLocaleLowerCase().includes(term)))
}

async function localAdminRequest(path: string, method = 'GET', data?: CategoryInput | ProductInput): Promise<{ available?: boolean; error?: string }> {
  if (!import.meta.env.DEV) throw new Error('Local management is unavailable in production.')
  const response = await fetch(`/__local-admin${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Tangi-Admin': '1' },
    ...(data ? { body: JSON.stringify(data) } : {}),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Local management request failed.')
  return result
}

export async function getLocalAdminStatus(): Promise<{ available: boolean; error: string }> {
  if (!import.meta.env.DEV) return { available: false, error: 'Local management is unavailable in production.' }
  try {
    const result = await localAdminRequest('/status')
    return { available: result.available === true, error: result.error || '' }
  } catch {
    return { available: false, error: 'Local management is unavailable. Check the local server configuration.' }
  }
}

export async function saveCategory(input: CategoryInput, id?: string): Promise<void> {
  if (!isEmulator) { await localAdminRequest(`/categories${id ? `/${encodeURIComponent(id)}` : ''}`, id ? 'PUT' : 'POST', input); return }
  const categories = collection(getDatabase(), 'categories')
  if (id) await updateDoc(doc(categories, id), { ...input })
  else await addDoc(categories, input)
}

export async function saveProduct(input: ProductInput, id?: string): Promise<void> {
  if (!isEmulator) { await localAdminRequest(`/products${id ? `/${encodeURIComponent(id)}` : ''}`, id ? 'PUT' : 'POST', input); return }
  const products = collection(getDatabase(), 'products')
  if (id) await updateDoc(doc(products, id), { ...input })
  else await addDoc(products, input)
}

export async function deleteProduct(id: string): Promise<void> {
  if (!isEmulator) { await localAdminRequest(`/products/${encodeURIComponent(id)}`, 'DELETE'); return }
  await deleteDoc(doc(getDatabase(), 'products', id))
}

export async function deleteCategory(id: string): Promise<void> {
  if (!isEmulator) { await localAdminRequest(`/categories/${encodeURIComponent(id)}`, 'DELETE'); return }
  const database = getDatabase()
  const assigned = await getDocs(query(collection(database, 'products'), where('categoryId', '==', id), limit(1)))
  if (!assigned.empty) throw new Error('Move or delete products in this category before deleting it.')
  await deleteDoc(doc(database, 'categories', id))
}