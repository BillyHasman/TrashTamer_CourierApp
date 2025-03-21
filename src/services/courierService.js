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

  // courierService.js
  // updateCourierPictureProfile: async (id, imageData) => {
  //   try {
  //     const token =
  //       'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ0cmFzaFRhbWVyIiwiaWQiOiI0ZjBkNjQxNC05M2Y1LTQ3YWMtODhmZS1lNDAyMGU1MGJhZTIiLCJyb2xlIjoiQ09VUklFUiIsInVzZXJuYW1lIjoia3VyaXIxMjMiLCJpYXQiOjE3NDI1NDE1ODAsImV4cCI6MTc0MjU3NzU4MH0.3Qv26qJdRyRjmqqixLR_eBUAAX_xtDUi7SZ7HBogCjw'

  //     const response = await fetch(
  //       'http://10.10.103.81:8080/api/v1/courier/upload',
  //       {
  //         method: 'PATCH',
  //         body: imageData,
  //         headers: {
  //           'Content-Type': 'multipart/form-data',
  //           Authorization: `Bearer ${token}`, // Tambahkan header Authorization dengan token bearer
  //         },
  //       }
  //     )

  //     if (!response.ok) {
  //       const errorData = await response.json()
  //       console.log('Fetch error response:', errorData)
  //       throw new Error(errorData.message || 'Failed to upload image')
  //     }

  //     const result = await response.json()
  //     console.log('Fetch response:', result)
  //     return result
  //   } catch (error) {
  //     console.error('Fetch Error:', {
  //       message: error.message,
  //     })
  //     throw error
  //   }
  // },
}

export default courierService
