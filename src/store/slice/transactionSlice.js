import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  transactions: [], // Pastikan transaksi memiliki array kosong sebagai nilai default
  loading: false,
  error: null,
}

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setTransactions: (state, action) => {
      state.transactions = action.payload || []
      state.loading = false
      state.error = null
    },
    setLoading: (state) => {
      state.loading = true
      state.error = null
    },
    setError: (state, action) => {
      state.loading = false
      state.error = action.payload
    },
  },
})

const transactionReducer = transactionSlice.reducer

export const { setTransactions, setLoading, setError } =
  transactionSlice.actions

export default transactionReducer
