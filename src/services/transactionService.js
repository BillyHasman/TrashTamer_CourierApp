import apiClient from './apiClient'

const transactionService = {
  getTransactionsByCourierId: async (courierId) => {
    try {
      // console.log(`Memanggil API /transaction/courier/${courierId}`)
      const response = await apiClient({
        method: 'get',
        url: `/transaction/courier/${courierId}`,
      })
      // console.log('Data dari /transaction/courier:', response.data)

      return response.data || []
    } catch (error) {
      console.error('Transaction Data Error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      })
      throw error
    }
  },
}

export default transactionService
