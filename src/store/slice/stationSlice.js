import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  station: null,
}

const stationSlice = createSlice({
  name: 'station',
  initialState,
  reducers: {
    setStation: (state, action) => {
      state.station = action.payload
    },
  },
})

const stationReducer = stationSlice.reducer

export const { setStation } = stationSlice.actions

export default stationReducer
