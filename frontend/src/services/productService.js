
import api from './api'

export const getAllProducts = async () => {
  const response = await api.get('/products')
  console.log('Fetched products:', response.data) // Log the fetched data
  return response.data
}
