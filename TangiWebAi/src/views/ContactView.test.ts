// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ContactView from './ContactView.vue'

describe('contact page', () => {
  it('explains that the email recipient must be configured', async () => {
    const wrapper = mount(ContactView)
    await wrapper.get('input[autocomplete="name"]').setValue('Guest')
    await wrapper.get('input[type="email"]').setValue('guest@example.com')
    await wrapper.get('textarea').setValue('Hello')
    await wrapper.get('form').trigger('submit')

    expect(wrapper.text()).toContain('restaurant email address has not been configured')
    expect(wrapper.text()).not.toContain('ready to send')
  })
})