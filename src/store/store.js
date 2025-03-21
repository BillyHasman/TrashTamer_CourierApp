import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slice/authSlice'
import courierReducer from './slice/courierSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    courier: courierReducer,
  },
})
