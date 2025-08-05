import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  token: null,
  user: null,
  courier: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.token = action.payload.token
      state.user = action.payload.user
      state.courier = action.payload.user.courier
    },
    logout: (state) => {
      state.token = null
      state.user = null
      state.courier = null
    },
  },
})

const authReducer = authSlice.reducer

export const { setCredentials, logout } = authSlice.actions

export default authReducer
