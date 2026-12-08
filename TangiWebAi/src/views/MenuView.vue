<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { ArrowUpRight, Search, X, UtensilsCrossed } from '@lucide/vue'
import { filterProducts, getCategories, getProducts } from '../menu'
import { formatPrice } from '../format'
import type { Category, Product } from '../types'

const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const search = ref('')
const categoryId = ref('')
const selected = ref<Product | null>(null)
const loading = ref(true)
const error = ref('')
const filtered = computed(() => filterProducts(products.value, search.value, categoryId.value))
const categoryName = (id: string) => categories.value.find(category => category.id === id)?.name || 'Menu item'
const badgeText = (product: Product) => product.badge?.trim() || ''

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [loadedProducts, loadedCategories] = await Promise.all([getProducts(), getCategories()])
    products.value = loadedProducts
    categories.value = loadedCategories
  } catch {
    error.value = 'We could not load the menu. Please try again.'
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>

<template>
  <main>
    <section class="menu-intro wrap">
      <div class="intro-copy"><span class="eyebrow"><span class="eyebrow-dot"></span> FRESHLY MADE, ALWAYS</span><h1>A little something<br /><em>for everyone.</em></h1><p>Good food is better together. Find your next favorite from our menu.</p></div>
      <div class="intro-stamp" aria-hidden="true"><UtensilsCrossed :size="32" /><span>MADE WITH CARE</span><strong>Every day.</strong></div>
    </section>
    <section class="menu-section wrap" aria-labelledby="menu-heading">
      <div class="section-heading"><div><span class="eyebrow muted">EXPLORE THE MENU</span><h2 id="menu-heading">Find your favorite<span class="accent">.</span></h2></div><span class="item-count" v-if="!loading && !error">{{ filtered.length }} {{ filtered.length === 1 ? 'item' : 'items' }}</span></div>
      <div class="filters"><label class="search-box"><Search :size="19" aria-hidden="true" /><span class="sr-only">Search the menu</span><input v-model="search" type="search" placeholder="Search dishes and drinks" /></label><label class="category-select"><span class="sr-only">Filter by category</span><select v-model="categoryId"><option value="">All categories</option><option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label></div>
      <div v-if="loading" class="state" role="status"><span class="spinner"></span> Loading the menu...</div>
      <div v-else-if="error" class="state error-state" role="alert"><p>{{ error }}</p><button class="button secondary" @click="load">Try again</button></div>
      <div v-else-if="!filtered.length" class="state"><UtensilsCrossed :size="28" /><h3>Nothing on the menu just yet.</h3><p v-if="search || categoryId">Try another search or category.</p><p v-else>Check back soon for something delicious.</p></div>
      <div v-else class="product-grid">
        <button v-for="product in filtered" :key="product.id" class="product-card" @click="selected = product">
          <div class="product-image"><img v-if="product.imageUrl" :src="product.imageUrl" :alt="product.name" @error="($event.target as HTMLImageElement).style.display = 'none'" /><span v-else class="image-placeholder"><UtensilsCrossed :size="30" /></span><span v-if="badgeText(product)" class="product-badge">{{ badgeText(product) }}</span><span class="card-arrow"><ArrowUpRight :size="18" /></span></div>
          <div class="product-content"><span class="product-category">{{ categoryName(product.categoryId) }}</span><div class="product-title"><h3>{{ product.name }}</h3><strong>{{ formatPrice(product.price) }}</strong></div><p>{{ product.description }}</p></div>
        </button>
      </div>
    </section>
    <TransitionRoot :show="selected !== null" as="template"><Dialog class="modal-root" @close="selected = null"><TransitionChild as="template" enter="transition" enter-from="opacity-0" enter-to="opacity-100" leave="transition" leave-from="opacity-100" leave-to="opacity-0"><div class="modal-backdrop" /></TransitionChild><div class="modal-wrap"><DialogPanel v-if="selected" class="modal-panel"><button class="modal-close" aria-label="Close product details" @click="selected = null"><X :size="20" /></button><div class="modal-image"><img v-if="selected.imageUrl" :src="selected.imageUrl" :alt="selected.name" @error="($event.target as HTMLImageElement).style.display = 'none'" /><UtensilsCrossed v-else :size="34" /><span v-if="badgeText(selected)" class="product-badge">{{ badgeText(selected) }}</span></div><div class="modal-content"><span class="product-category">{{ categoryName(selected.categoryId) }}</span><DialogTitle class="modal-title">{{ selected.name }}</DialogTitle><p>{{ selected.description }}</p><strong class="modal-price">{{ formatPrice(selected.price) }}</strong></div></DialogPanel></div></Dialog></TransitionRoot>
  </main>
</template>