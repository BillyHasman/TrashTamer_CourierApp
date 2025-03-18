import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { NAVIGATION_PATH } from './NavigationPath'
import TabNavigator from './TabNavigator'
import TransactionDetailScreen from '../screens/TransactionDetail/TransactionDetailScreen'
import SplashScreen from '../screens/Splash/SplashScreen'
import LoginScreen from '../screens/Login/LoginScreen'
import EditProfileScreen from '../screens/Profile/EditProfile/EditProfileScreen'

const Stack = createStackNavigator()

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName='Splash'
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name='Splash' component={SplashScreen} />
        <Stack.Screen name='Login' component={LoginScreen} />
        <Stack.Screen name='Main' component={TabNavigator} />
        <Stack.Screen
          name={NAVIGATION_PATH.TRANSACTION_DETAIL}
          component={TransactionDetailScreen}
        />
        <Stack.Screen name='EditProfile' component={EditProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default AppNavigator
