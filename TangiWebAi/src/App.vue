<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Moon, Sun } from '@lucide/vue'

type Theme = 'light' | 'dark'
const theme = ref<Theme>('light')

function applyTheme(value: Theme) {
      theme.value = value
      document.documentElement.dataset.theme = value
      localStorage.setItem('tangi-theme', value)
}

function toggleTheme() {
      applyTheme(theme.value === 'light' ? 'dark' : 'light')
}

onMounted(() => {
      const savedTheme = localStorage.getItem('tangi-theme')
      const initialTheme = savedTheme === 'light' || savedTheme === 'dark'
            ? savedTheme
            : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      applyTheme(initialTheme)
})
</script>

<template>
      <div class="app-shell">
            <header class="site-header">
                  <div class="header-inner">
                        <RouterLink class="brand" to="/" aria-label="Tangi menu home"><span class="brand-mark">T</span><span>TANGI<span class="brand-dot">.</span></span></RouterLink>
                        <div class="header-actions">
                                  <nav aria-label="Main navigation"><RouterLink to="/">Menu</RouterLink><RouterLink to="/contact">Contact</RouterLink><RouterLink to="/manage">Manage</RouterLink></nav>
                              <button class="theme-toggle" type="button" :aria-label="`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`" :title="`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`" @click="toggleTheme">
                                    <Moon v-if="theme === 'light'" :size="18" aria-hidden="true" />
                                    <Sun v-else :size="18" aria-hidden="true" />
                                    <span>{{ theme === 'light' ? 'Dark' : 'Light' }}</span>
                              </button>
                        </div>
                  </div>
            </header>
            <RouterView />
            <footer class="site-footer"><div><strong>TANGI.</strong><span>Good food, good company.</span></div><span>Made for sharing.</span></footer>
      </div>
</template>
