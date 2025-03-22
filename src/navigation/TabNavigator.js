import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { NAVIGATION_PATH } from './NavigationPath'
import DashboardScreen from '../screens/Dashboard/DashboardScreen'
import TransactionScreen from '../screens/Transaction/TransactionScreen'
import ProfileScreen from '../screens/Profile/ProfileScreen'
import { StyleSheet } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../shared/styles/colors'

const Tab = createBottomTabNavigator()

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.secondary,
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tab.Screen
        name={NAVIGATION_PATH.DASHBOARD}
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name='dashboard' color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name={NAVIGATION_PATH.TRANSACTIONS}
        component={TransactionScreen}
        options={{
          tabBarLabel: 'Transactions',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name='receipt-long' color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name='Profile'
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name='person' color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  )
}

const styles = StyleSheet.create({
  tabBar: {
    marginHorizontal: 20,
    position: 'absolute',
    bottom: 25,
    left: 20,
    right: 20,
    elevation: 5,
    backgroundColor: COLORS.white,
    borderRadius: 30,
    height: 60,
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderTopWidth: 0,
  },
  tabBarItem: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 5,
  },
})

export default TabNavigator
