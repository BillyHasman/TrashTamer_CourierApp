'use client'

import { useState } from 'react'
import {
  View,
  Text,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native'
import { styles } from './TransactionScreen.styles'
import { transactions } from '../data/DummyData/transactions'
import { courier } from '../data/DummyData/courier'
import TransactionCard from '../components/TransactionCard'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../styles/colors'

const TransactionScreen = ({ route }) => {
  const initialTab = route.params?.initialTab || 'active'
  const [activeTab, setActiveTab] = useState(initialTab)

  const filteredTransactions = transactions.filter((transaction) => {
    if (activeTab === 'active') return transaction.status === 'onProgress'
    if (activeTab === 'completed') return transaction.status === 'completed'
    if (activeTab === 'pending') return transaction.status === 'pending'
    return false
  })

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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor={COLORS.primary} />

      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Transactions</Text>
            <Text style={styles.headerSubtitle}>Manage your waste pickups</Text>
          </View>
          <Image source={{ uri: courier.image }} style={styles.profileImage} />
        </View>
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
