import localStorage from '../utils/localStorage'
import apiClient from './apiClient'

const authService = {
  login: async (username, password) => {
    try {
      // console.log('Logging in with', username, password)
      const response = await apiClient({
        method: 'post',
        url: '/auth/login',
        data: { username, password },
      })
      // console.log('Login Response: ', response)

      const { token } = response.data

      if (token) {
        await localStorage.setData('token', token)
        return token
      }

      throw new Error('Token not received')
    } catch (error) {
      // console.error('Login Error:', error)
      throw error
    }
  },

  logout: async () => {
    await localStorage.removeData('token')
  },

  getCurrentUser: async () => {
    return await localStorage.getData('token')
  },
}

export default authService
