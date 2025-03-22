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

  // Determine status color and text
  const getStatusStyle = () => {
    switch (transaction.status) {
      case 'onProgress':
        return {
          color: COLORS.warning,
          text: 'On Progress',
          indicatorColor: COLORS.warning,
        }
      case 'completed':
        return {
          color: COLORS.success,
          text: 'Completed',
          indicatorColor: COLORS.success,
        }
      case 'pending':
        return {
          color: COLORS.darkGray,
          text: 'Pending',
          indicatorColor: COLORS.darkGray,
        }
      default:
        return {
          color: COLORS.darkGray,
          text: transaction.status,
          indicatorColor: COLORS.darkGray,
        }
    }
  }

  const statusStyle = getStatusStyle()

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <Text style={styles.title}>Pickup {transaction.user.fullName} Waste</Text>
      <Text style={styles.description}>
        There are {transaction.details.length} of type waste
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
