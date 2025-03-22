'use client'

import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Modal,
  Pressable,
  TextInput,
} from 'react-native'
import { styles } from './TransactionDetailScreen.styles'
import { useNavigation, useRoute } from '@react-navigation/native'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../../shared/styles/colors'

const TransactionDetailScreen = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const [transactionData, setTransactionData] = useState(
    route.params.transaction
  )

  const [deleteModalVisible, setDeleteModalVisible] = useState(false)
  const [submitModalVisible, setSubmitModalVisible] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  const [weights, setWeights] = useState(
    transactionData.details.reduce((acc, detail) => {
      acc[detail.id] = '2.5'
      return acc
    }, {})
  )

  const handleWeightChange = (id, value) => {
    // Allow numbers and a single decimal point
    const regex = /^[0-9]*\.?[0-9]*$/
    if (regex.test(value)) {
      setWeights({
        ...weights,
        [id]: value,
      })
    }
  }

  const handleDeleteItem = (itemId) => {
    setItemToDelete(itemId)
    setDeleteModalVisible(true)
  }

  const confirmDelete = () => {
    // Filter out the item to delete
    const updatedDetails = transactionData.details.filter(
      (detail) => detail.id !== itemToDelete
    )

    // Update the transaction data
    setTransactionData({
      ...transactionData,
      details: updatedDetails,
    })

    setDeleteModalVisible(false)
    setItemToDelete(null)
  }

  const handleSubmit = () => {
    setSubmitModalVisible(true)
  }

  const confirmSubmit = () => {
    setSubmitModalVisible(false)
    Alert.alert('Success', 'Transaction submitted successfully')
    navigation.goBack()
  }

  // Check if status is pending or completed
  const isStatusPendingOrCompleted =
    transactionData.status === 'pending' ||
    transactionData.status === 'completed'

  // Format status text based on status value
  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending'
      case 'onProgress':
        return 'On Progress'
      case 'completed':
        return 'Completed'
      default:
        return status
    }
  }

  // Get status color based on status value
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return COLORS.darkGray
      case 'onProgress':
        return COLORS.warning
      case 'completed':
        return COLORS.success
      default:
        return COLORS.darkGray
    }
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
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: getStatusColor(transactionData.status) },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(transactionData.status) },
              ]}
            >
              {getStatusText(transactionData.status)}
            </Text>
          </View>

          <Text style={styles.cardTitle}>User Information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Full Name:</Text>
            <Text style={styles.infoValue}>
              {transactionData.user.fullName}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address:</Text>
            <Text style={styles.infoValue}>{transactionData.user.address}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>
              {transactionData.user.phoneNumber}
            </Text>
          </View>
        </View>

        {/* Transaction Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Waste Details</Text>

          {transactionData.details.map((detail) => (
            <View key={detail.id} style={styles.detailCard}>
              <View style={styles.detailHeader}>
                <Text style={styles.categoryName}>{detail.category}</Text>
                {!isStatusPendingOrCompleted && (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteItem(detail.id)}
                  >
                    <MaterialIcons
                      name='delete'
                      size={16}
                      color={COLORS.white}
                    />
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.detailRow}>
                <View style={styles.labelWithIcon}>
                  <MaterialIcons
                    name='monitor-weight'
                    size={18}
                    color={COLORS.darkGray}
                  />
                  <Text style={styles.detailLabel}>Weight:</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[
                      styles.weightInput,
                      isStatusPendingOrCompleted && styles.disabledInput,
                    ]}
                    value={weights[detail.id]}
                    onChangeText={(value) =>
                      handleWeightChange(detail.id, value)
                    }
                    keyboardType='decimal-pad'
                    editable={!isStatusPendingOrCompleted}
                  />
                  <Text style={styles.unitText}>kg</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.labelWithIcon}>
                  <MaterialIcons
                    name='attach-money'
                    size={18}
                    color={COLORS.darkGray}
                  />
                  <Text style={styles.detailLabel}>Price:</Text>
                </View>
                <Text style={styles.detailValue}>
                  Rp {detail.price.toLocaleString()}
                </Text>
              </View>

              <Text style={styles.detailDescription}>{detail.description}</Text>
            </View>
          ))}
        </View>

        {/* Submit Button - Only show for onProgress status */}
        {transactionData.status === 'onProgress' && (
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <MaterialIcons name='check-circle' size={20} color={COLORS.white} />
            <Text style={styles.submitButtonText}>Submit Pickup</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        animationType='fade'
        transparent={true}
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <MaterialIcons name='delete' size={24} color={COLORS.danger} />
              <Text style={styles.modalTitle}>Delete Waste Item</Text>
            </View>

            <Text style={styles.modalText}>
              Are you sure you want to delete this waste item?
            </Text>

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalDeleteButton]}
                onPress={confirmDelete}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Submit Confirmation Modal */}
      <Modal
        animationType='fade'
        transparent={true}
        visible={submitModalVisible}
        onRequestClose={() => setSubmitModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <MaterialIcons name='help' size={24} color={COLORS.primary} />
              <Text style={styles.modalTitle}>Confirm Submission</Text>
            </View>

            <Text style={styles.modalText}>
              Is all the information correct? Once submitted, you cannot make
              changes.
            </Text>

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setSubmitModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Review Again</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalSubmitButton]}
                onPress={confirmSubmit}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

export default TransactionDetailScreen
