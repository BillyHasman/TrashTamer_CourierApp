import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slice/authSlice'
import courierReducer from './slice/courierSlice'
import stationReducer from './slice/stationSlice'
import transactionReducer from './slice/transactionSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    courier: courierReducer,
    station: stationReducer,
    transactions: transactionReducer,
  },
})
