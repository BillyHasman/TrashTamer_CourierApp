import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  courier: null,
}

const courierSlice = createSlice({
  name: 'courier',
  initialState,
  reducers: {
    setCourier: (state, action) => {
      state.courier = action.payload
    },
    clearCourier: (state) => {
      state.courier = null
    },
    updateCourierData: (state, action) => {
      state.courier = { ...state.courier, ...action.payload }
    },
  },
})

const courierReducer = courierSlice.reducer

export const { setCourier, clearCourier, updateCourierData } =
  courierSlice.actions

export default courierReducer
