'use client'

import { useState, useEffect } from 'react'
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
import TransactionCard from '../../components/TransactionCard'
import { transactions } from '../../data/DummyData/transactions'
import { courier } from '../../data/DummyData/courier'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../../styles/colors'
import { NAVIGATION_PATH } from '../../navigation/NavigationPath'

const DashboardScreen = ({ navigation }) => {
  const [greeting, setGreeting] = useState('')

  // Filter transactions by status
  const activeTransactions = transactions.filter(
    (transaction) => transaction.status === 'onProgress'
  )

  const completedTransactions = transactions.filter(
    (transaction) => transaction.status === 'completed'
  )

  const pendingTransactions = transactions.filter(
    (transaction) => transaction.status === 'pending'
  )

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) {
      setGreeting('Good Morning')
    } else if (hour < 18) {
      setGreeting('Good Afternoon')
    } else {
      setGreeting('Good Evening')
    }
  }, [])

  const handleViewAll = () => {
    navigation.navigate(NAVIGATION_PATH.TRANSACTIONS, { initialTab: 'active' })
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.courierName}>{courier.fullname}</Text>
            <View style={styles.locationContainer}>
              <MaterialIcons
                name='location-on'
                size={16}
                color={COLORS.white}
              />
              <Text style={styles.locationText}>
                {courier.current_station.name}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.profileContainer}
            onPress={() => navigation.navigate('Profile')}
          >
            <Image
              source={{ uri: courier.image }}
              style={styles.profileImage}
            />
            <View style={styles.notificationBadge} />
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
