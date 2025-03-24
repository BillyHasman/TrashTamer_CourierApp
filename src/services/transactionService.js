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

  updateTransactionStatus: async (transactionId, status, formData = null) => {
    try {
      const data = formData || new FormData()
      if (!formData) {
        const requestBody = JSON.stringify({
          transactionId: transactionId,
          transactionStatus: status,
        })
        data.append('transactionStatusUpdateRequest', requestBody)
      }

      const response = await apiClient({
        method: 'patch',
        url: '/transaction/status',
        data: data,
      })

      return response
    } catch (error) {
      throw error
    }
  },

  updateTransactionDetail: async (transactionDetailId, weight) => {
    try {
      const response = await apiClient({
        method: 'patch',
        url: '/transaction/detail/update',
        data: {
          transactionDetailId,
          weight,
        },
      })
      console.log('update transaction detail: ', response)
      return response.data
    } catch (error) {
      throw error
    }
  },

  deleteTransactionDetail: async (transactionDetailId) => {
    try {
      const response = await apiClient({
        method: 'delete',
        url: `/transaction/detail/${transactionDetailId}`,
      })
      return response
    } catch (error) {
      throw error
    }
  },

  getTransactionTimeline: async (transactionId) => {
    try {
      const response = await apiClient({
        method: 'get',
        url: `/timeline/${transactionId}`,
      })
      return response.data || []
    } catch (error) {
      throw error
    }
  },
}

export default transactionService
