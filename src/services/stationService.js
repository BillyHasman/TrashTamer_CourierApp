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
      throw error
    }
  },
}

export default stationService
