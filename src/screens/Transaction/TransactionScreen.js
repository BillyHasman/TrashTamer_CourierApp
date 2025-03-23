import { useState, useEffect } from 'react'
import {
  View,
  Text,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  FlatList,
} from 'react-native'
import { styles } from './TransactionScreen.styles'
import TransactionCard from '../../components/TransactionCard'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../../shared/styles/colors'
import transactionService from '../../services/transactionService'
import { useDispatch, useSelector } from 'react-redux'
import {
  setTransactions,
  setLoading,
  setError,
} from '../../store/slice/transactionSlice'
import courierService from '../../services/courierService'

const TransactionScreen = ({ route }) => {
  const initialTab = route.params?.initialTab || 'active'
  const [activeTab, setActiveTab] = useState(initialTab)
  const dispatch = useDispatch()

  const { courier, user } = useSelector((state) => state.courier)
  const { transactions, loading, error } = useSelector(
    (state) => state.transactions
  )

  console.log('Courier:', courier)
  console.log('Transaction Courier ID:', transactions)
  useEffect(() => {
    const fetchData = async () => {
      try {
        dispatch(setLoading())

        // Cek apakah courier sudah ada, kalau belum fetch data courier
        if (!courier && user?.courier?.id) {
          const courierData = await courierService.getCourierDataById(
            user?.courier?.id
          )
          dispatch(setCourier(courierData))
        }

        // Fetch transactions for the courier
        const transactionsData =
          await transactionService.getTransactionsByCourierId(user?.courier?.id)

        // Log the fetched transactions data
        console.log('Transactions Data:', transactionsData) // Log the fetched transactions data

        dispatch(setTransactions(transactionsData))
      } catch (err) {
        console.error('Error fetching transactions:', err)
        dispatch(setError('Failed to load transaction data'))
      }
    }

    if (user?.courier?.id) {
      fetchData()

      // Polling every 5 seconds
      const interval = setInterval(fetchData, 5000)

      // Clean up when component unmounts
      return () => clearInterval(interval)
    }
  }, [dispatch, user?.courier?.id, courier])

  const filteredTransactions = transactions.filter((transaction) => {
    if (activeTab === 'active')
      return (
        transaction.transactionStatus === 'PROGRESS' ||
        transaction.transactionStatus === 'PICKED'
      )
    if (activeTab === 'completed')
      return transaction.transactionStatus === 'DONE'
    if (activeTab === 'pending')
      return (
        transaction.transactionStatus === 'PENDING' ||
        transaction.transactionStatus === 'SCHEDULED'
      )
    return false
  })

  const totalTransactions = transactions.length

  const getTabDescription = (tab) => {
    switch (tab) {
      case 'pending':
        return 'Ready to start your eco-friendly journey!'
      case 'active':
        return "You're making the world greener right now!"
      case 'completed':
        return 'Amazing work saving our planet!'
      default:
        return 'Manage your waste pickups'
    }
  }

  const renderTabButton = (tabName, label, icon) => {
    const isActive = activeTab === tabName
    return (
      <TouchableOpacity
        style={[styles.tabButton, isActive && styles.activeTabButton]}
        onPress={() => setActiveTab(tabName)}
      >
        <MaterialIcons
          name={icon}
          size={20}
          color={isActive ? COLORS.white : COLORS.darkGray}
        />
        <Text
          style={[styles.tabButtonText, isActive && styles.activeTabButtonText]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    )
  }

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name='inbox' size={64} color={COLORS.lightGray} />
      <Text style={styles.emptyText}>No {activeTab} transactions found</Text>
    </View>
  )

  if (loading) {
    return <Loading />
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor={COLORS.primary} />

      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Transactions</Text>
          <Text style={styles.totalTransactions}>
            {totalTransactions} Total
          </Text>
        </View>
        <Text style={styles.headerSubtitle}>
          {getTabDescription(activeTab)}
        </Text>
      </View>

      <View style={styles.tabContainer}>
        {renderTabButton('pending', 'Pending', 'schedule')}
        {renderTabButton('active', 'Active', 'pending-actions')}
        {renderTabButton('completed', 'Completed', 'check-circle')}
      </View>

      <View style={styles.content}>
        {filteredTransactions.length > 0 ? (
          <FlatList
            data={filteredTransactions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <TransactionCard transaction={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          renderEmptyState()
        )}
      </View>
    </SafeAreaView>
  )
}

export default TransactionScreen
