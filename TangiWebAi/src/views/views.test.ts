// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import MenuView from './MenuView.vue'
import AdminView from './AdminView.vue'
import { deleteCategory, deleteProduct, getCategories, getProducts, saveCategory, saveProduct } from '../menu'

vi.mock('../firebase', () => ({ isEmulator: true }))
vi.mock('../menu', async importOriginal => {
  const original = await importOriginal<typeof import('../menu')>()
  return { ...original, getProducts: vi.fn(), getCategories: vi.fn(), saveProduct: vi.fn(), saveCategory: vi.fn(), deleteProduct: vi.fn(), deleteCategory: vi.fn() }
})

const categories = [{ id: 'food', name: 'Food', description: '' }]
const products = [{ id: '1', name: 'Salad', description: 'Fresh greens', price: 8, categoryId: 'food', imageUrl: '' }]

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getCategories).mockResolvedValue(categories)
  vi.mocked(getProducts).mockResolvedValue(products)
})

describe('menu', () => {
  it('shows loading, then filters the loaded menu', async () => {
    const wrapper = mount(MenuView)
    expect(wrapper.text()).toContain('Loading the menu')
    await flushPromises()
    expect(wrapper.text()).toContain('Salad')
    await wrapper.get('input').setValue('not on the menu')
    expect(wrapper.text()).toContain('Try another search')
  })

  it('reports load failures and retries', async () => {
    vi.mocked(getProducts).mockRejectedValueOnce(new Error('offline'))
    const wrapper = mount(MenuView)
    await flushPromises()
    expect(wrapper.text()).toContain('could not load')
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Salad')
  })

  it('opens and closes product details', async () => {
    const wrapper = mount(MenuView, { attachTo: document.body })
    await flushPromises()
    await wrapper.get('.product-card').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain('Fresh greens')
    document.body.querySelector<HTMLButtonElement>('[aria-label="Close product details"]')?.click()
    await flushPromises()
    expect(document.body.querySelector('[aria-label="Close product details"]')).toBeNull()
    wrapper.unmount()
  })
})

describe('management', () => {
  it('creates a category', async () => {
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
    await wrapper.findAll('button').find(button => button.text().includes('Add category'))!.trigger('click')
    await wrapper.get('input').setValue('Drinks')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(saveCategory).toHaveBeenCalledWith({ name: 'Drinks', description: '' }, undefined)
    expect(wrapper.text()).toContain('Changes saved')
  })

  it('rejects whitespace-only product names', async () => {
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.findAll('button').find(button => button.text().includes('Add product'))!.trigger('click')
    const inputs = wrapper.findAll('input')
    await inputs[0]!.setValue('   ')
    await inputs[1]!.setValue('4')
    await wrapper.get('textarea').setValue('Description')
    await wrapper.get('select').setValue('food')
    await wrapper.get('form').trigger('submit')
    expect(saveProduct).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('valid non-negative price')
  })

  it('updates and deletes a product', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.get('[aria-label="Edit Salad"]').trigger('click')
    await wrapper.findAll('input')[0]!.setValue('Updated salad')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(saveProduct).toHaveBeenCalledWith({ name: 'Updated salad', description: 'Fresh greens', price: 8, categoryId: 'food', imageUrl: '', badge: '' }, '1')
    await wrapper.get('[aria-label="Delete Salad"]').trigger('click')
    await flushPromises()
    expect(deleteProduct).toHaveBeenCalledWith('1')
    vi.restoreAllMocks()
  })

  it('creates a product with its selected category', async () => {
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.findAll('button').find(button => button.text().includes('Add product'))!.trigger('click')
    await wrapper.findAll('input')[0]!.setValue('Soup')
    await wrapper.findAll('input')[1]!.setValue('6.5')
    await wrapper.get('textarea').setValue('Warm soup')
    await wrapper.get('select').setValue('food')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(saveProduct).toHaveBeenCalledWith({ name: 'Soup', description: 'Warm soup', price: 6.5, categoryId: 'food', imageUrl: '', badge: '' }, undefined)
  })

  it('updates and deletes a category', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
    await wrapper.get('[aria-label="Edit Food"]').trigger('click')
    await wrapper.get('input').setValue('Meals')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(saveCategory).toHaveBeenCalledWith({ name: 'Meals', description: '' }, 'food')
    await wrapper.get('[aria-label="Delete Food"]').trigger('click')
    await flushPromises()
    expect(deleteCategory).toHaveBeenCalledWith('food')
    vi.restoreAllMocks()
  })

  it('displays a deletion failure', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.mocked(deleteCategory).mockRejectedValue(new Error('Move or delete products'))
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
    await wrapper.get('[aria-label="Delete Food"]').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Move or delete products')
    vi.restoreAllMocks()
  })
})

describe('product badges', () => {
  const badgedProducts = [
    { ...products[0]!, badge: 'Best Seller' },
    { id: '2', name: 'Soup', description: 'Warm soup', price: 6, categoryId: 'food', imageUrl: '' },
  ]

  it('shows the badge on a product card', async () => {
    vi.mocked(getProducts).mockResolvedValue(badgedProducts)
    const wrapper = mount(MenuView)
    await flushPromises()
    expect(wrapper.findAll('.product-card')[0]!.text()).toContain('Best Seller')
  })

  it('shows no badge text on a product without one', async () => {
    vi.mocked(getProducts).mockResolvedValue(badgedProducts)
    const wrapper = mount(MenuView)
    await flushPromises()
    expect(wrapper.findAll('.product-card')[1]!.text()).not.toContain('Best Seller')
  })

  it('shows the badge in the product details', async () => {
    vi.mocked(getProducts).mockResolvedValue(badgedProducts)
    const wrapper = mount(MenuView, { attachTo: document.body })
    await flushPromises()
    await wrapper.get('.product-card').trigger('click')
    await flushPromises()
    const dialog = document.body.querySelector('[aria-label="Close product details"]')?.closest('[role="dialog"]')
    expect(dialog?.textContent).toContain('Best Seller')
    wrapper.unmount()
  })

  it('shows a product badge in the management list', async () => {
    vi.mocked(getProducts).mockResolvedValue(badgedProducts)
    const wrapper = mount(AdminView)
    await flushPromises()
    expect(wrapper.text()).toContain('Best Seller')
  })

  it('saves a trimmed badge for a new product', async () => {
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.findAll('button').find(button => button.text().includes('Add product'))!.trigger('click')
    await wrapper.findAll('input')[0]!.setValue('Soup')
    await wrapper.findAll('input')[1]!.setValue('6.5')
    await wrapper.get('textarea').setValue('Warm soup')
    await wrapper.get('select').setValue('food')
    await wrapper.findAll('label').find(label => label.text().startsWith('Badge'))!.get('input').setValue("  Chef's Special  ")
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(saveProduct).toHaveBeenCalledWith({ name: 'Soup', description: 'Warm soup', price: 6.5, categoryId: 'food', imageUrl: '', badge: "Chef's Special" }, undefined)
  })

  it('loads the existing badge when editing a product', async () => {
    vi.mocked(getProducts).mockResolvedValue(badgedProducts)
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.get('[aria-label="Edit Salad"]').trigger('click')
    const badge = wrapper.findAll('label').find(label => label.text().startsWith('Badge'))!.get('input')
    expect((badge.element as HTMLInputElement).value).toBe('Best Seller')
  })

  it('saves an empty badge when the badge is cleared', async () => {
    vi.mocked(getProducts).mockResolvedValue(badgedProducts)
    const wrapper = mount(AdminView)
    await flushPromises()
    await wrapper.get('[aria-label="Edit Salad"]').trigger('click')
    await wrapper.findAll('label').find(label => label.text().startsWith('Badge'))!.get('input').setValue('')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(saveProduct).toHaveBeenCalledWith({ name: 'Salad', description: 'Fresh greens', price: 8, categoryId: 'food', imageUrl: '', badge: '' }, '1')
  })
})