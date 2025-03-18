import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { NAVIGATION_PATH } from './NavigationPath'
import TabNavigator from './TabNavigator'
import TransactionDetailScreen from '../screens/TransactionDetailScreen'

const Stack = createStackNavigator()

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name={NAVIGATION_PATH.DASHBOARD_TAB}
          component={TabNavigator}
        />
        <Stack.Screen
          name={NAVIGATION_PATH.TRANSACTION_DETAIL}
          component={TransactionDetailScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default AppNavigator
