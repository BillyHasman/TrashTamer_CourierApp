import axios from 'axios'
import localStorage from '../utils/localStorage'

const client = axios.create({
  baseURL: 'http://10.10.103.81:8080/api/v1',
  timeout: 10000,
})

client.interceptors.request.use(async (config) => {
  try {
    if (config.url !== '/auth/login') {
      const token = await localStorage.getData('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      } else {
        console.log('No token found in localStorage')
      }
    }
    if (
      (config.method === 'put' ||
        config.method === 'post' ||
        config.method === 'patch') &&
      !(config.data instanceof FormData)
    ) {
      config.headers['Content-Type'] = 'application/json'
    } else if (config.data instanceof FormData) {
      config.headers['Content-Type'] = 'multipart/form-data'
    }
    return config
  } catch (error) {
    return config
  }
})

const apiClient = async ({ method, url, data = null }) => {
  try {
    const response = await client[method](url, data)
    return response.data
  } catch (error) {
    console.log('API Client Error:', error.message)
    if (error.response) {
      console.log('Response Data:', error.response.data)
      console.log('Response Status:', error.response.status)
    } else if (error.request) {
      console.log('Request:', error.request)
    } else {
      console.log('Error Config:', error.config)
    }
    throw error
  }
}

export default apiClient
