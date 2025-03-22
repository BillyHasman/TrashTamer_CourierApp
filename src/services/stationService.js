import apiClient from './apiClient'

const stationService = {
  getStations: async (courierId = null) => {
    try {
      const response = await apiClient({
        method: 'get',
        url: '/station',
        params: courierId ? { courierId } : undefined,
      })
      return response.data
    } catch (error) {
      console.error('Station Data Error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      })
      throw error
    }
  },

  getStationByCourierId: async (courierId) => {
    try {
      const response = await apiClient({
        method: 'get',
        url: `/station/courier/${courierId}`,
      })
      return response.data
    } catch (error) {
      console.error('Station by Courier ID Error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      })
      throw error
    }
  },
}

export default stationService
