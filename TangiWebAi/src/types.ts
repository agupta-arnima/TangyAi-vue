export interface Category {
  id: string
  name: string
  description: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  categoryId: string
  imageUrl: string
  badge?: string
}

export type CategoryInput = Omit<Category, 'id'>
export type ProductInput = Omit<Product, 'id'>