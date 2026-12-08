<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ArrowUpRight, Mail, MessageCircle } from '@lucide/vue'

const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() || ''
const hasRecipient = computed(() => contactEmail.length > 0)
const sentToMailApp = ref(false)
const formError = ref('')
const form = reactive({ name: '', email: '', subject: '', message: '' })

function prepareMessage() {
  formError.value = ''
  sentToMailApp.value = false
  if (!hasRecipient.value) {
    formError.value = 'The restaurant email address has not been configured yet.'
    return
  }

  const subject = encodeURIComponent(form.subject.trim() || `Message from ${form.name.trim()}`)
  const body = encodeURIComponent(`From: ${form.name.trim()} <${form.email.trim()}>\n\n${form.message.trim()}`)
  window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
  sentToMailApp.value = true
}
</script>

<template>
  <main class="contact-page">
    <section class="contact-hero wrap">
      <div class="contact-copy">
        <span class="eyebrow"><span class="eyebrow-dot"></span> WE'D LOVE TO HEAR FROM YOU</span>
        <h1>Let's talk<br /><em>good food.</em></h1>
        <p>Questions about the menu, a note for our team, or just want to share a favorite? Send us a message.</p>
        <a v-if="hasRecipient" class="contact-email" :href="`mailto:${contactEmail}`"><Mail :size="17" />{{ contactEmail }}<ArrowUpRight :size="15" /></a>
        <div v-else class="contact-email pending-email"><Mail :size="17" />Email contact is being set up</div>
      </div>
      <figure class="contact-photo">
        <img src="https://dotnetmasteryimages.blob.core.windows.net/copilot-tangyai-images/Caprese.png" alt="Fresh Caprese salad with tomatoes, mozzarella, and basil" />
        <figcaption><span>FROM OUR TABLE</span><strong>Made with care, shared with you.</strong></figcaption>
      </figure>
    </section>

    <section class="contact-body">
      <div class="wrap contact-layout">
        <div class="contact-aside">
          <span class="eyebrow muted">A NOTE TO OUR TABLE</span>
          <h2>What can we<br />help you with<span class="accent">?</span></h2>
          <p>Leave your details and your note will open in your email app, ready for you to send.</p>
          <div class="aside-note"><MessageCircle :size="20" /><span>For the quickest reply, include a way for us to reach you.</span></div>
        </div>

        <form class="contact-form" @submit.prevent="prepareMessage">
          <div class="contact-form-grid">
            <label>Your name<input v-model="form.name" autocomplete="name" maxlength="120" required placeholder="Name" /></label>
            <label>Your email<input v-model="form.email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com" /></label>
          </div>
          <label>Subject <span class="optional-label">(optional)</span><input v-model="form.subject" maxlength="160" placeholder="What is this about?" /></label>
          <label>Your message<textarea v-model="form.message" rows="6" maxlength="5000" required placeholder="Write your message here..."></textarea></label>
          <p v-if="formError" class="contact-feedback error" role="alert">{{ formError }}</p>
          <p v-else-if="sentToMailApp" class="contact-feedback success" role="status">Your email app should open with your message ready to send.</p>
          <button class="button primary contact-submit" type="submit">Prepare message <ArrowUpRight :size="17" /></button>
        </form>
      </div>
    </section>
  </main>
</template>