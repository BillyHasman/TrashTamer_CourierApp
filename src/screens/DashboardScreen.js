import { View, Text, ScrollView, SafeAreaView } from 'react-native'
import { styles } from './DashboardScreen.styles'
import TransactionCard from '../components/TransactionCard'
import { transactions } from '../data/DummyData/transactions'

const DashboardScreen = () => {
  const onProgressTransactions = transactions.filter(
    (transaction) => transaction.status === 'onProgress'
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hello, Arief</Text>
        <Text style={styles.headerSubtitle}>
          Manage waste pickups from ragunan A
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>OnGoing Pickups</Text>

        {onProgressTransactions.length > 0 ? (
          onProgressTransactions.map((transaction) => (
            <TransactionCard key={transaction.id} transaction={transaction} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No active pickups at the moment.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

export default DashboardScreen
