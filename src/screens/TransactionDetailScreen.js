import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native'
import { styles } from './TransactionDetailScreen.styles'
import { useNavigation, useRoute } from '@react-navigation/native'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../styles/colors'

const TransactionDetailScreen = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const { transaction } = route.params

  const handleApprove = () => {
    Alert.alert(
      'Approve Transaction',
      'Are you sure you want to approve this transaction?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Approve',
          onPress: () => {
            // Handle approve logic here
            Alert.alert('Success', 'Transaction approved successfully')
            navigation.goBack()
          },
        },
      ]
    )
  }

  const handleReject = () => {
    Alert.alert(
      'Reject Transaction',
      'Are you sure you want to reject this transaction?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          onPress: () => {
            // Handle reject logic here
            Alert.alert('Success', 'Transaction rejected successfully')
            navigation.goBack()
          },
        },
      ]
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name='arrow-back' color={COLORS.white} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pickup Details</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* User Information Card */}
        <View style={styles.card}>
          <View style={styles.statusContainer}>
            <View style={styles.statusIndicator} />
            <Text style={styles.statusText}>On Progress</Text>
          </View>

          <Text style={styles.cardTitle}>User Information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Full Name:</Text>
            <Text style={styles.infoValue}>{transaction.user.fullName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address:</Text>
            <Text style={styles.infoValue}>{transaction.user.address}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{transaction.user.phoneNumber}</Text>
          </View>
        </View>

        {/* Transaction Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Waste Details</Text>

          {transaction.details.map((detail) => (
            <View key={detail.id} style={styles.detailCard}>
              <Text style={styles.categoryName}>{detail.category}</Text>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Quantity:</Text>
                <Text style={styles.detailValue}>{detail.quantity} box</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Price:</Text>
                <Text style={styles.detailValue}>
                  Rp {detail.price.toLocaleString()}
                </Text>
              </View>

              <Text style={styles.detailDescription}>{detail.description}</Text>
            </View>
          ))}

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={handleReject}
            >
              <Text style={styles.rejectButtonText}>Reject</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.approveButton}
              onPress={handleApprove}
            >
              <Text style={styles.approveButtonText}>Approve</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default TransactionDetailScreen
