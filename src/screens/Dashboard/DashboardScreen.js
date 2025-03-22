import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native'
import { styles } from './DashboardScreen.styles'
import { MaterialIcons } from '@expo/vector-icons'
import TransactionCard from '../../components/TransactionCard'
import { transactions } from '../../data/DummyData/transactions'
import courierService from '../../services/courierService'
import { setCourier } from '../../store/slice/courierSlice'
import Loading from '../../shared/components/Loading/Loading'
import { COLORS } from '../../shared/styles/colors'

const DashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch()
  const { courier } = useSelector((state) => state.courier)
  const { user } = useSelector((state) => state.auth)
  const [greeting, setGreeting] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) {
      setGreeting('Good Morning')
    } else if (hour < 18) {
      setGreeting('Good Afternoon')
    } else {
      setGreeting('Good Evening')
    }

    const courierId = user?.courier?.id

    if (!courierId) {
      console.error('Courier ID not found in auth state!')
      setIsLoading(false)
      return
    }

    const fetchCourierData = async () => {
      try {
        console.log('Fetching courier data for ID:', courierId)
        const data = await courierService.getCourierDataById(courierId)
        console.log('Fetched courier data:', data)
        dispatch(setCourier(data))
      } catch (error) {
        console.error('Error fetching courier data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCourierData()
  }, [user?.courier?.id, dispatch])

  if (isLoading || !courier) {
    return <Loading />
  }

  const activeTransactions = transactions.filter(
    (transaction) => transaction.status === 'onProgress'
  )
  const completedTransactions = transactions.filter(
    (transaction) => transaction.status === 'completed'
  )
  const pendingTransactions = transactions.filter(
    (transaction) => transaction.status === 'pending'
  )

  const handleViewAll = () => {
    navigation.navigate('Transactions', { initialTab: 'active' })
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.courierName}>{courier.fullName}</Text>
            <View style={styles.locationContainer}>
              <MaterialIcons
                name='location-on'
                size={16}
                color={COLORS.white}
              />
              <Text style={styles.locationText}>{courier.address} Station</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.profileContainer}
            onPress={() => navigation.navigate('Profile')}
          >
            <Image
              source={{ uri: courier.imageUrl }}
              style={styles.profileImage}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingTransactions.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{activeTransactions.length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {completedTransactions.length}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>OnGoing Pickups</Text>
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={handleViewAll}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <MaterialIcons
              name='arrow-forward'
              size={16}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {activeTransactions.length > 0 ? (
            activeTransactions.map((transaction) => (
              <TransactionCard key={transaction.id} transaction={transaction} />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <MaterialIcons name='inbox' size={48} color={COLORS.lightGray} />
              <Text style={styles.emptyText}>
                No active pickups at the moment.
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

export default DashboardScreen
