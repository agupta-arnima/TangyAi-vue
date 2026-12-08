import { describe, expect, it } from 'vitest'
import { filterProducts } from './menu'
import type { Product } from './types'

const products: Product[] = [
  { id: '1', name: 'Garden Salad', description: 'Fresh greens', price: 8, categoryId: 'food', imageUrl: '' },
  { id: '2', name: 'Lemon Tea', description: 'Fresh lemon', price: 4, categoryId: 'drinks', imageUrl: '' },
]

describe('filterProducts', () => {
  it('searches names and descriptions without case sensitivity', () => {
    expect(filterProducts(products, ' SALAD ', '').map(product => product.id)).toEqual(['1'])
    expect(filterProducts(products, 'LEMON', '').map(product => product.id)).toEqual(['2'])
  })

  it('combines category and search filters and supports all categories', () => {
    expect(filterProducts(products, 'fresh', 'food').map(product => product.id)).toEqual(['1'])
    expect(filterProducts(products, 'fresh', '')).toHaveLength(2)
    expect(filterProducts(products, 'salad', 'drinks')).toHaveLength(0)
  })
})