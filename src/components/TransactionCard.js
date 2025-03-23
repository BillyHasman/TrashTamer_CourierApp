import { View, Text, TouchableOpacity } from 'react-native'
import { styles } from './TransactionCard.styles'
import { useNavigation } from '@react-navigation/native'
import { NAVIGATION_PATH } from '../navigation/NavigationPath'
import { COLORS } from '../shared/styles/colors'

const TransactionCard = ({ transaction }) => {
  const navigation = useNavigation()

  const handlePress = () => {
    navigation.navigate(NAVIGATION_PATH.TRANSACTION_DETAIL, { transaction })
  }

  const getStatusStyle = () => {
    switch (transaction.transactionStatus) {
      case 'PENDING':
        return {
          color: COLORS.darkGray,
          text: 'Pending',
          indicatorColor: COLORS.darkGray,
        }
      case 'SCHEDULED':
        return {
          color: COLORS.warning,
          text: 'On Scheduled',
          indicatorColor: COLORS.warning,
        }
      case 'PROGRESS':
        return {
          color: COLORS.primary,
          text: 'In Progress',
          indicatorColor: COLORS.primary,
        }
      case 'PICKED':
        return {
          color: COLORS.info,
          text: 'Picked',
          indicatorColor: COLORS.info,
        }
      case 'DONE':
        return {
          color: COLORS.success,
          text: 'Completed',
          indicatorColor: COLORS.success,
        }
      case 'REJECTED':
        return {
          color: COLORS.danger,
          text: 'Rejected',
          indicatorColor: COLORS.danger,
        }
      default:
        return {
          color: COLORS.darkGray,
          text: 'Unknown Status',
          indicatorColor: COLORS.darkGray,
        }
    }
  }

  const statusStyle = getStatusStyle()

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <Text style={styles.title}>
        Pickup {transaction.userResponse.fullName} Waste
      </Text>
      <Text style={styles.description}>
        There are {transaction.total} items of waste
      </Text>
      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusIndicator,
            { backgroundColor: statusStyle.indicatorColor },
          ]}
        />
        <Text style={[styles.statusText, { color: statusStyle.color }]}>
          {statusStyle.text}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

export default TransactionCard
