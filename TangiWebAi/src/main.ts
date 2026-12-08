import './assets/main.css'

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import MenuView from './views/MenuView.vue'
import AdminView from './views/AdminView.vue'
import ContactView from './views/ContactView.vue'

const router = createRouter({
	history: createWebHistory(),
	routes: [
		{ path: '/', component: MenuView },
		{ path: '/manage', component: AdminView },
		{ path: '/contact', component: ContactView },
	],
})

createApp(App).use(router).mount('#app')
