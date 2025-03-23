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
import courierService from '../../services/courierService'
import stationService from '../../services/stationService'
import transactionService from '../../services/transactionService'
import { setCourier } from '../../store/slice/courierSlice'
import { setStation } from '../../store/slice/stationSlice'
import {
  setTransactions,
  setLoading,
  setError,
} from '../../store/slice/transactionSlice'
import Loading from '../../shared/components/Loading/Loading'
import { COLORS } from '../../shared/styles/colors'

const DashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch()
  const { courier } = useSelector((state) => state.courier)
  const { user } = useSelector((state) => state.auth)
  const { station } = useSelector((state) => state.station)
  const { transactions, loading, error } = useSelector(
    (state) => state.transactions
  )
  const [greeting, setGreeting] = useState('')
  const [isDataLoaded, setIsDataLoaded] = useState(false)

  useEffect(() => {
    const setGreetingBasedOnTime = () => {
      const hour = new Date().getHours()
      if (hour < 12) setGreeting('Good Morning')
      else if (hour < 18) setGreeting('Good Afternoon')
      else setGreeting('Good Evening')
    }

    const fetchData = async () => {
      try {
        if (!isDataLoaded) dispatch(setLoading())

        setGreetingBasedOnTime()

        const courierId = user?.courier?.id
        if (!courierId) {
          throw new Error('Courier ID not found in auth state')
        }

        // Fetch courier data
        const courierData = await courierService.getCourierDataById(courierId)
        // console.log('dataCourier:', courierData)
        dispatch(setCourier(courierData))

        // Fetch station data
        try {
          const stationData = await stationService.getStationByCourierId(
            courierId
          )
          if (stationData?.courier?.id === courierId) {
            dispatch(setStation(stationData))
          } else {
            dispatch(setStation(null))
          }
        } catch (err) {
          if (err.response?.status === 404) {
            console.warn('No station found for this courier')
            dispatch(setStation(null))
          } else {
            dispatch(setError('Failed to load station data'))
          }
        }

        // Fetch transactions for the courier
        try {
          const transactionsData =
            await transactionService.getTransactionsByCourierId(courierId)
          // console.log('Transactions Data:', transactionsData)
          dispatch(setTransactions(transactionsData))
          setIsDataLoaded(true)
        } catch (err) {
          if (err.response?.status === 404) {
            dispatch(setTransactions([]))
          } else {
            dispatch(setError('Failed to load transaction data'))
          }
        }
      } catch (err) {
        dispatch(setError(err.message || 'Failed to load dashboard data'))
      }
    }

    const interval = setInterval(fetchData, 5000)

    fetchData()

    return () => clearInterval(interval)
  }, [user?.courier?.id, dispatch, isDataLoaded])

  // Filter transactions based on status
  const pendingTransactions =
    transactions?.filter(
      (t) =>
        t.transactionStatus === 'PENDING' || t.transactionStatus === 'SCHEDULED'
    ) || []

  const activeTransactions =
    transactions?.filter(
      (t) =>
        t.transactionStatus === 'PROGRESS' || t.transactionStatus === 'PICKED'
    ) || []

  const completedTransactions =
    transactions?.filter((t) => t.transactionStatus === 'DONE') || []

  const handleViewAll = () => {
    navigation.navigate('Transactions', { initialTab: 'active' })
  }

  if (loading) {
    return <Loading />
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => fetchData()}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  if (!courier) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Courier data not available</Text>
      </SafeAreaView>
    )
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
              <Text style={styles.locationText}>
                {station ? `${station.name} Station` : 'No Station Assigned'}
              </Text>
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
          <Text style={styles.sectionTitle}>Ongoing Pickups</Text>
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
