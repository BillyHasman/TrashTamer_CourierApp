import localStorage from '../utils/localStorage'
import apiClient from './apiClient'

const authService = {
  login: async (username, password) => {
    try {
      const response = await apiClient({
        method: 'post',
        url: '/auth/login',
        data: { username, password },
      })

      const { token } = response.data

      if (token) {
        await localStorage.setData('token', token)
        return token
      }

      throw new Error('Token not received')
    } catch (error) {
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
