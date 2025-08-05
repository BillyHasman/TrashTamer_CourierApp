import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  transactions: [],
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
    updateTransactionStatus: (state, action) => {
      const updatedTransactions = state.transactions.map((transaction) =>
        transaction.id === action.payload.transactionId
          ? { ...transaction, transactionStatus: action.payload.status }
          : transaction
      )
      state.transactions = updatedTransactions
    },
  },
})

const transactionReducer = transactionSlice.reducer

export const {
  setTransactions,
  setLoading,
  setError,
  updateTransactionStatus,
} = transactionSlice.actions

export default transactionReducer
