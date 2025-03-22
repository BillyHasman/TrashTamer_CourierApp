import apiClient from './apiClient'

const transactionService = {
  getTransactionsByCourierId: async (courierId) => {
    try {
      const response = await apiClient({
        method: 'get',
        url: `/transaction/courier/${courierId}`,
      })

      return response.data || []
    } catch (error) {
      throw error
    }
  },
}

export default transactionService
