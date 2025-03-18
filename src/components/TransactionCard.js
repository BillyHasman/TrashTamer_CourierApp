import { View, Text, TouchableOpacity } from 'react-native'
import { styles } from './TransactionCard.styles'
import { useNavigation } from '@react-navigation/native'
import { NAVIGATION_PATH } from '../navigation/NavigationPath'

const TransactionCard = ({ transaction }) => {
  const navigation = useNavigation()

  const handlePress = () => {
    navigation.navigate(NAVIGATION_PATH.TRANSACTION_DETAIL, { transaction })
  }

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <Text style={styles.title}>{transaction.title}</Text>
      <Text style={styles.description}>{transaction.description}</Text>
      <View style={styles.statusContainer}>
        <View style={styles.statusIndicator} />
        <Text style={styles.statusText}>On Progress</Text>
      </View>
    </TouchableOpacity>
  )
}

export default TransactionCard
