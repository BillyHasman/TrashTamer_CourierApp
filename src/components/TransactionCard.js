import { View, Text, TouchableOpacity } from 'react-native'
import { styles } from './TransactionCard.styles'
import { useNavigation } from '@react-navigation/native'
import { NAVIGATION_PATH } from '../navigation/NavigationPath'
import { COLORS } from '../shared/styles/colors'
import { MaterialIcons } from '@expo/vector-icons'

const formatDate = (isoDate) => {
  const date = new Date(isoDate)

  const day = date.getDate()
  const month = date.toLocaleString('en-US', { month: 'short' })
  const year = date.getFullYear()
  const formattedDate = `${day} ${month}, ${year}`

  const timeOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }
  const formattedTime = date.toLocaleTimeString('en-US', timeOptions)

  return `${formattedDate} - ${formattedTime}`
}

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
          icon: 'schedule',
        }
      case 'SCHEDULED':
        return {
          color: COLORS.warning,
          text: 'On Scheduled',
          indicatorColor: COLORS.warning,
          icon: 'event',
        }
      case 'PROGRESS':
        return {
          color: COLORS.warning,
          text: 'In Progress',
          indicatorColor: COLORS.warning,
          icon: 'pending-actions',
        }
      case 'PICKED':
        return {
          color: COLORS.info,
          text: 'Picked',
          indicatorColor: COLORS.info,
          icon: 'local-shipping',
        }
      case 'DONE':
        return {
          color: COLORS.success,
          text: 'Completed',
          indicatorColor: COLORS.success,
          icon: 'check-circle',
        }
      case 'REJECTED':
        return {
          color: COLORS.danger,
          text: 'Rejected',
          indicatorColor: COLORS.danger,
          icon: 'cancel',
        }
      default:
        return {
          color: COLORS.darkGray,
          text: 'Unknown Status',
          indicatorColor: COLORS.darkGray,
          icon: 'help',
        }
    }
  }

  const statusStyle = getStatusStyle()

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Pickup {transaction.userResponse.fullName}'s Waste
        </Text>
        <Text style={styles.itemCount}>
          {transaction.details.length} Item
          {transaction.details.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <MaterialIcons
          name='calendar-today'
          size={16}
          color={COLORS.darkGray}
        />
        <Text style={styles.infoText}>{formatDate(transaction.createdAt)}</Text>
      </View>
      <View style={styles.infoRow}>
        <MaterialIcons name='location-on' size={16} color={COLORS.darkGray} />
        <Text style={styles.infoText} numberOfLines={1} ellipsizeMode='tail'>
          {transaction.pickUpAddress}
        </Text>
      </View>

      <View style={styles.statusContainer}>
        <View
        // style={[
        //   styles.statusIndicator,
        //   { backgroundColor: statusStyle.indicatorColor },
        // ]}
        />
        <MaterialIcons
          name={statusStyle.icon}
          size={16}
          color={statusStyle.color}
          style={styles.statusIcon}
        />
        <Text style={[styles.statusText, { color: statusStyle.color }]}>
          {statusStyle.text}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

export default TransactionCard
