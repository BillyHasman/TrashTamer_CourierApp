import { Provider } from 'react-redux'
import AppNavigator from './src/navigation/AppNavigator'
import { store } from './src/store/store'
import { useFonts, Poppins_400Regular } from '@expo-google-fonts/poppins'
import { Text } from 'react-native'
import React, { useEffect } from 'react'

const App = () => {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
  })

  useEffect(() => {
    if (fontsLoaded) {
      const originalRender = Text.render
      Text.render = function (props) {
        const { style, ...rest } = props
        return originalRender.call(this, {
          ...rest,
          style: [{ fontFamily: 'Poppins_400Regular' }, style],
        })
      }
    }
  }, [fontsLoaded])

  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  )
}

export default App
