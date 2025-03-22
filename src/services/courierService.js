import apiClient from './apiClient'

const courierService = {
  getCourierData: async () => {
    try {
      const response = await apiClient({
        method: 'get',
        url: '/courier',
      })
      return response.data
    } catch (error) {
      console.error('Courier Data Error:', error)
      throw error
    }
  },

  getCourierDataById: async (id) => {
    try {
      const response = await apiClient({
        method: 'get',
        url: `/courier/${id}`,
      })
      return response.data
    } catch (error) {
      console.error('Courier Data By ID Error:', error)
      throw error
    }
  },

  updateCourierProfile: async (id, updatedData) => {
    try {
      const response = await apiClient({
        method: 'put',
        url: '/courier',
        data: updatedData,
      })
      return response.data
    } catch (error) {
      console.error(
        'Update Courier Profile Error:',
        error.response?.data || error.message
      )
      throw error
    }
  },

  updateCourierPictureProfile: async (id, imageData) => {
    try {
      console.log('Sending imageData to /courier/upload:', imageData)
      const response = await apiClient({
        method: 'patch',
        url: '/courier/upload',
        data: imageData,
        headers: {
          'Content-Type': 'multipart/form-data', // Pastikan header ini ada
        },
      })
      console.log('Upload response:', response)
      return response
    } catch (error) {
      console.error('Update Courier Picture Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      })
      throw error
    }
  },
}

export default courierService
