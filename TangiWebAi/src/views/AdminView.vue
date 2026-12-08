<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Pencil, Plus, Trash2, X } from '@lucide/vue'
import { isEmulator } from '../firebase'
import { deleteCategory, deleteProduct, getCategories, getLocalAdminStatus, getProducts, saveCategory, saveProduct } from '../menu'
import { formatPrice } from '../format'
import type { Category, Product } from '../types'

const tab = ref<'products' | 'categories'>('products')
const categories = ref<Category[]>([])
const products = ref<Product[]>([])
const loading = ref(true)
const canManage = ref(isEmulator)
const managementMessage = ref('')
const loaded = ref(false)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const editing = ref(false)
const editingId = ref<string | undefined>()
const productForm = reactive({ name: '', description: '', price: '', categoryId: '', imageUrl: '', badge: '' })
const categoryForm = reactive({ name: '', description: '' })

async function load() {
  loading.value = true
  error.value = ''
  try {
    if (!isEmulator) {
      const status = await getLocalAdminStatus()
      canManage.value = status.available
      managementMessage.value = status.error
    }
    const [loadedProducts, loadedCategories] = await Promise.all([getProducts(), getCategories()])
    products.value = loadedProducts
    categories.value = loadedCategories
    loaded.value = true
  } catch {
    error.value = 'Could not load management data. Check your Firebase settings and try again.'
  } finally {
    loading.value = false
  }
}
function startNew() {
  editingId.value = undefined
  Object.assign(productForm, { name: '', description: '', price: '', categoryId: '', imageUrl: '', badge: '' })
  Object.assign(categoryForm, { name: '', description: '' })
  error.value = ''
  notice.value = ''
  editing.value = true
}
function editProduct(product: Product) {
  startNew()
  editingId.value = product.id
  Object.assign(productForm, product, { price: String(product.price) })
}
function editCategory(category: Category) {
  startNew()
  editingId.value = category.id
  Object.assign(categoryForm, category)
}
function switchTab(value: 'products' | 'categories') {
  tab.value = value
  editing.value = false
  error.value = ''
  notice.value = ''
}
async function submit() {
  error.value = ''
  notice.value = ''
  if (tab.value === 'products' && (!productForm.name.trim() || !productForm.description.trim() || !productForm.categoryId || !String(productForm.price).trim() || !Number.isFinite(Number(productForm.price)) || Number(productForm.price) < 0)) {
    error.value = 'Enter a name, description, category, and a valid non-negative price.'
    return
  }
  if (tab.value === 'categories' && !categoryForm.name.trim()) {
    error.value = 'Enter a category name.'
    return
  }
  busy.value = true
  try {
    if (tab.value === 'products') {
      await saveProduct({ name: productForm.name.trim(), description: productForm.description.trim(), price: Number(productForm.price), categoryId: productForm.categoryId, imageUrl: productForm.imageUrl.trim(), badge: productForm.badge.trim() }, editingId.value)
    } else {
      await saveCategory({ name: categoryForm.name.trim(), description: categoryForm.description.trim() }, editingId.value)
    }
    editing.value = false
    await load()
    if (!error.value) notice.value = 'Changes saved.'
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Could not save your changes.'
  } finally {
    busy.value = false
  }
}
async function remove(item: Product | Category) {
  if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    if (tab.value === 'products') await deleteProduct(item.id)
    else await deleteCategory(item.id)
    await load()
    if (!error.value) notice.value = 'Item deleted.'
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Could not delete this item.'
  } finally {
    busy.value = false
  }
}
onMounted(load)
</script>

<template>
  <main class="wrap admin-page">
    <div class="admin-heading"><div><span class="eyebrow muted">MENU MANAGEMENT</span><h1>Keep it fresh<span class="accent">.</span></h1><p>Manage the dishes, drinks, and categories on your menu.</p></div><button v-if="canManage && !loading && !error" class="button primary" @click="startNew"><Plus :size="18" /> Add {{ tab === 'products' ? 'product' : 'category' }}</button></div>
    <p v-if="!loading && !canManage" class="info-banner">{{ managementMessage || 'Management is available only on a configured local development server.' }}</p>
    <p v-else-if="!loading && !isEmulator && canManage" class="info-banner">Local management is connected to your live Firebase project. Changes affect the public menu.</p>
    <div class="tabs" role="tablist" aria-label="Manage menu"><button role="tab" :aria-selected="tab === 'products'" :class="{ active: tab === 'products' }" @click="switchTab('products')">Products <span>{{ products.length }}</span></button><button role="tab" :aria-selected="tab === 'categories'" :class="{ active: tab === 'categories' }" @click="switchTab('categories')">Categories <span>{{ categories.length }}</span></button></div>
    <div v-if="notice" class="notice" role="status">{{ notice }}</div>
    <div v-if="error" class="error-banner" role="alert">{{ error }} <button v-if="!editing" @click="load">Try again</button></div>
    <div v-if="loading" class="state" role="status"><span class="spinner"></span> Loading menu data...</div>
    <template v-else-if="loaded">
      <form v-if="editing && canManage" class="editor" @submit.prevent="submit">
        <div class="editor-heading"><h2>{{ editingId ? 'Edit' : 'Add' }} {{ tab === 'products' ? 'product' : 'category' }}</h2><button type="button" class="icon-button" aria-label="Close form" @click="editing = false"><X :size="19" /></button></div>
        <template v-if="tab === 'products'"><div class="form-grid"><label>Name <input v-model="productForm.name" required maxlength="120" /></label><label>Category <select v-model="productForm.categoryId" required><option disabled value="">Select a category</option><option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label><label>Price <input v-model="productForm.price" type="number" min="0" step="0.01" required /></label><label>Image URL <input v-model="productForm.imageUrl" type="url" placeholder="https://" /></label><label>Badge <span class="optional-label">(optional)</span><input v-model="productForm.badge" maxlength="30" placeholder="e.g. Best Seller" /></label></div><label>Description <textarea v-model="productForm.description" rows="3" required></textarea></label><p v-if="!categories.length" class="form-help">Create a category before adding a product.</p></template>
        <template v-else><label>Name <input v-model="categoryForm.name" required maxlength="120" /></label><label>Description <textarea v-model="categoryForm.description" rows="3"></textarea></label></template>
        <div class="form-actions"><button class="button primary" type="submit" :disabled="busy || (tab === 'products' && !categories.length)">{{ busy ? 'Saving...' : 'Save changes' }}</button><button class="button secondary" type="button" @click="editing = false">Cancel</button></div>
      </form>
      <div v-if="tab === 'products'" class="admin-list"><div v-if="!products.length" class="state">No products yet.</div><div v-for="product in products" :key="product.id" class="list-row"><div><strong>{{ product.name }}</strong><p>{{ categories.find(category => category.id === product.categoryId)?.name || 'Unknown category' }} <span class="list-separator">/</span> {{ formatPrice(product.price) }}<span v-if="product.badge?.trim()" class="list-badge">{{ product.badge }}</span></p></div><div v-if="canManage" class="row-actions"><button class="icon-button" :disabled="busy" :aria-label="`Edit ${product.name}`" @click="editProduct(product)"><Pencil :size="17" /></button><button class="icon-button danger" :disabled="busy" :aria-label="`Delete ${product.name}`" @click="remove(product)"><Trash2 :size="17" /></button></div></div></div>
      <div v-else class="admin-list"><div v-if="!categories.length" class="state">No categories yet.</div><div v-for="category in categories" :key="category.id" class="list-row"><div><strong>{{ category.name }}</strong><p>{{ category.description || 'No description' }}</p></div><div v-if="canManage" class="row-actions"><button class="icon-button" :disabled="busy" :aria-label="`Edit ${category.name}`" @click="editCategory(category)"><Pencil :size="17" /></button><button class="icon-button danger" :disabled="busy" :aria-label="`Delete ${category.name}`" @click="remove(category)"><Trash2 :size="17" /></button></div></div></div>
    </template>
  </main>
</template>