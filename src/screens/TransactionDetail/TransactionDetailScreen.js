import { useState, useEffect } from 'react'
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Modal,
  Linking,
  Image,
} from 'react-native'
import { styles } from './TransactionDetailScreen.styles'
import { useNavigation, useRoute } from '@react-navigation/native'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../../shared/styles/colors'
import transactionService from '../../services/transactionService'
import { useDispatch } from 'react-redux'
import { updateTransactionStatus } from '../../store/slice/transactionSlice'
import * as ImagePicker from 'expo-image-picker'

const retryRequest = async (fn, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === retries - 1) throw error
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

const formatDate = (isoDate) => {
  const date = new Date(isoDate)

  const dateOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }
  const formattedDate = date.toLocaleDateString('en-US', dateOptions)
  const timeOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }
  const formattedTime = date.toLocaleTimeString('en-US', timeOptions)

  return `${formattedDate} - ${formattedTime}`
}

const TransactionDetailScreen = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const dispatch = useDispatch()

  const [transactionData, setTransactionData] = useState(
    route.params?.transaction
  )
  const [weights, setWeights] = useState(
    transactionData.details.reduce((acc, detail) => {
      acc[detail.id] = detail.weight.toString()
      return acc
    }, {})
  )
  const [itemsToDelete, setItemsToDelete] = useState([])
  const [pendingWeights, setPendingWeights] = useState({})
  const [uploadedImage, setUploadedImage] = useState(null)
  const [timelineImageUrl, setTimelineImageUrl] = useState(null)
  const [fullScreenImageUri, setFullScreenImageUri] = useState(null) // Hanya satu state untuk fullscreen
  const [successModalVisible, setSuccessModalVisible] = useState(false)
  const [errorModalVisible, setErrorModalVisible] = useState(false)
  const [modalMessage, setModalMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  useEffect(() => {
    const fetchTimeline = async () => {
      try {
        const timelineData = await transactionService.getTransactionTimeline(
          transactionData.id
        )
        const pickedEntry = timelineData.find(
          (entry) => entry.status === 'PICKED'
        )
        if (pickedEntry && pickedEntry.imageUrl)
          setTimelineImageUrl(pickedEntry.imageUrl)
      } catch (error) {
        console.error('Error fetching timeline:', error)
        setModalMessage('Failed to load timeline data.')
        setErrorModalVisible(true)
      }
    }
    fetchTimeline()
  }, [transactionData.id])

  const handleWeightChange = (id, value) => {
    const regex = /^[0-9]*\.?[0-9]*$/
    if (!regex.test(value)) return
    setWeights((prev) => ({ ...prev, [id]: value }))
    const newWeight = parseFloat(value)
    if (isNaN(newWeight)) return

    const detail = transactionData.details.find((d) => d.id === id)
    setPendingWeights((prev) =>
      newWeight !== detail.weight
        ? { ...prev, [id]: newWeight }
        : { ...prev, [id]: undefined }
    )
    setTransactionData((prev) => ({
      ...prev,
      details: prev.details.map((d) =>
        d.id === id ? { ...d, weight: newWeight } : d
      ),
    }))
  }

  const openMap = async (latitude, longitude) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
    if (await Linking.canOpenURL(url)) await Linking.openURL(url)
    else {
      setModalMessage('Unable to open Google Maps. Please install Google Maps.')
      setErrorModalVisible(true)
    }
  }

  const handleDeleteItem = (itemId) => {
    if (transactionData.details.length <= 1) {
      setModalMessage('Cannot delete the last item in the transaction.')
      setErrorModalVisible(true)
      return
    }
    const item = transactionData.details.find((detail) => detail.id === itemId)
    setItemToDelete({ id: itemId, name: item.waste.name })
    setConfirmDeleteVisible(true)
  }

  const confirmDelete = () => {
    setConfirmDeleteVisible(false)
    setItemsToDelete((prev) => [...prev, itemToDelete])
    setTransactionData((prev) => ({
      ...prev,
      details: prev.details.filter((detail) => detail.id !== itemToDelete.id),
    }))
    setWeights((prev) => {
      const newWeights = { ...prev }
      delete newWeights[itemToDelete.id]
      return newWeights
    })
    setPendingWeights((prev) => {
      const newPending = { ...prev }
      delete newPending[itemToDelete.id]
      return newPending
    })
    setModalMessage(`Item "${itemToDelete.name}" marked for deletion.`)
    setSuccessModalVisible(true)
    setItemToDelete(null)
  }

  const pickImage = async () => {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync()
    if (!granted) {
      setModalMessage('Camera permission is required.')
      setErrorModalVisible(true)
      return
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: 'images',
      quality: 1,
    })
    if (!result.canceled) setUploadedImage(result.assets[0].uri)
  }

  const handleStatusChange = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      let newStatus
      if (transactionData.transactionStatus === 'SCHEDULED') {
        await retryRequest(() =>
          transactionService.updateTransactionStatus(
            transactionData.id,
            'PROGRESS'
          )
        )
        newStatus = 'PROGRESS'
      } else if (transactionData.transactionStatus === 'PROGRESS') {
        if (!uploadedImage) throw new Error('Please upload an image.')
        if (transactionData.details.length === 0)
          throw new Error('At least one item is required.')

        for (const item of itemsToDelete)
          await retryRequest(() =>
            transactionService.deleteTransactionDetail(item.id)
          )
        for (const [detailId, newWeight] of Object.entries(pendingWeights)) {
          if (newWeight !== undefined)
            await retryRequest(() =>
              transactionService.updateTransactionDetail(detailId, newWeight)
            )
        }

        const formData = new FormData()
        formData.append(
          'transactionStatusUpdateRequest',
          JSON.stringify({
            transactionId: transactionData.id,
            transactionStatus: 'PICKED',
          })
        )
        formData.append('image', {
          uri: uploadedImage,
          type: 'image/jpeg',
          name: 'proof.jpg',
        })
        await retryRequest(() =>
          transactionService.updateTransactionStatus(
            transactionData.id,
            'PICKED',
            formData
          )
        )
        newStatus = 'PICKED'

        const timelineData = await transactionService.getTransactionTimeline(
          transactionData.id
        )
        const pickedEntry = timelineData.find(
          (entry) => entry.status === 'PICKED'
        )
        if (pickedEntry && pickedEntry.imageUrl)
          setTimelineImageUrl(pickedEntry.imageUrl)

        setItemsToDelete([])
        setPendingWeights({})
        setUploadedImage(null)
      } else return

      dispatch(
        updateTransactionStatus({
          transactionId: transactionData.id,
          status: newStatus,
        })
      )
      setTransactionData((prev) => ({ ...prev, transactionStatus: newStatus }))
      setModalMessage(
        `Transaction status updated to ${getStatusStyle(newStatus).text}!`
      )
      setSuccessModalVisible(true)
    } catch (error) {
      setModalMessage(
        error.message.includes('network')
          ? 'Network error: Please check your connection.'
          : error.message || 'Failed to update.'
      )
      setErrorModalVisible(true)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusStyle = (status) => {
    const styles = {
      PENDING: { color: COLORS.darkGray, text: 'Pending', icon: 'schedule' },
      SCHEDULED: { color: COLORS.warning, text: 'On Scheduled', icon: 'event' },
      PROGRESS: {
        color: COLORS.warning,
        text: 'In Progress',
        icon: 'pending-actions',
      },
      PICKED: { color: COLORS.info, text: 'Picked', icon: 'local-shipping' },
      DONE: { color: COLORS.success, text: 'Completed', icon: 'check-circle' },
      REJECTED: { color: COLORS.danger, text: 'Rejected', icon: 'cancel' },
    }
    return (
      styles[status] || {
        color: COLORS.darkGray,
        text: 'Unknown Status',
        icon: 'help',
      }
    )
  }

  const renderActionButtons = () => {
    const status = transactionData.transactionStatus
    const statusStyle = getStatusStyle(status)
    const imageUri = status === 'PROGRESS' ? uploadedImage : timelineImageUrl

    return (
      <>
        {imageUri && (
          <TouchableOpacity
            style={styles.imagePreviewContainer}
            onPress={() => setFullScreenImageUri(imageUri)}
          >
            <Image source={{ uri: imageUri }} style={styles.imagePreview} />
          </TouchableOpacity>
        )}

        {status === 'SCHEDULED' && (
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleStatusChange}
            disabled={isLoading}
          >
            <MaterialIcons name='check-circle' size={20} color={COLORS.white} />
            <Text style={styles.submitButtonText}>
              {isLoading ? 'Processing...' : 'Start Pickup'}
            </Text>
          </TouchableOpacity>
        )}

        {status === 'PROGRESS' && (
          <>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickImage}
              disabled={isLoading}
            >
              <MaterialIcons name='camera-alt' size={20} color={COLORS.white} />
              <Text style={styles.submitButtonText}>Upload Image</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleStatusChange}
              disabled={isLoading}
            >
              <MaterialIcons
                name='check-circle'
                size={20}
                color={COLORS.white}
              />
              <Text style={styles.submitButtonText}>
                {isLoading ? 'Processing...' : 'Deliver to Station'}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {status === 'PICKED' && (
          <TouchableOpacity
            style={[styles.submitButton, styles.disabledButton]}
            disabled={true}
          >
            <MaterialIcons name='check-circle' size={20} color={COLORS.gray} />
            <Text style={[styles.submitButtonText, { color: COLORS.gray }]}>
              Waiting for Approval from Admin
            </Text>
          </TouchableOpacity>
        )}

        {status === 'DONE' && (
          <TouchableOpacity style={styles.submitButton} disabled={true}>
            <MaterialIcons name='check-circle' size={20} color={COLORS.white} />
            <Text style={styles.submitButtonText}>Transaction Completed</Text>
          </TouchableOpacity>
        )}
      </>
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
        <View style={styles.card}>
          <View style={styles.statusContainer}>
            <MaterialIcons
              name={getStatusStyle(transactionData.transactionStatus).icon}
              size={20}
              color={getStatusStyle(transactionData.transactionStatus).color}
              style={styles.statusIcon}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: getStatusStyle(transactionData.transactionStatus)
                    .color,
                  fontSize: 17,
                },
              ]}
            >
              {getStatusStyle(transactionData.transactionStatus).text}
            </Text>
          </View>

          <Text style={styles.cardTitle}>User Information</Text>
          {[
            {
              icon: 'person',
              label: 'Full Name',
              value: transactionData.userResponse.fullName,
            },
            {
              icon: 'location-on',
              label: 'Address',
              value: transactionData.pickUpAddress,
              action: () =>
                openMap(transactionData.latitude, transactionData.longitude),
              actionText: 'View on Maps',
            },
            {
              icon: 'phone',
              label: 'Phone',
              value: transactionData.userResponse.phoneNumber,
            },
            {
              icon: 'event',
              label: 'Request Date',
              value: formatDate(transactionData.createdAt),
            },
          ].map((item, index) => (
            <View key={index} style={styles.infoRow}>
              <View style={styles.infoIconContainer}>
                <MaterialIcons
                  name={item.icon}
                  size={20}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
                {item.action && (
                  <TouchableOpacity
                    style={styles.viewOnMapsButton}
                    onPress={item.action}
                  >
                    <MaterialIcons
                      name='map'
                      size={16}
                      color={COLORS.primary}
                    />
                    <Text style={styles.viewOnMaps}>{item.actionText}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Waste Details</Text>
          {transactionData.details.map((detail) => (
            <View key={detail.id} style={styles.detailCard}>
              <View style={styles.detailHeader}>
                <Text style={styles.categoryName}>{detail.waste.name}</Text>
                {transactionData.transactionStatus === 'PROGRESS' && (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteItem(detail.id)}
                    disabled={isLoading}
                  >
                    <MaterialIcons
                      name='delete'
                      size={16}
                      color={isLoading ? COLORS.gray : COLORS.white}
                    />
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Weight:</Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[
                      styles.weightInput,
                      transactionData.transactionStatus !== 'PROGRESS' &&
                        styles.disabledInput,
                    ]}
                    value={weights[detail.id]}
                    onChangeText={(value) =>
                      handleWeightChange(detail.id, value)
                    }
                    keyboardType='decimal-pad'
                    editable={transactionData.transactionStatus === 'PROGRESS'}
                  />
                  <Text style={styles.unitText}>kg</Text>
                </View>
              </View>
              <Text style={styles.detailDescription}>
                {detail.waste.description}
              </Text>
            </View>
          ))}
        </View>

        {renderActionButtons()}
      </ScrollView>

      {fullScreenImageUri && (
        <Modal
          visible={true}
          transparent={true}
          onRequestClose={() => setFullScreenImageUri(null)}
        >
          <TouchableOpacity
            style={styles.fullScreenImageContainer}
            onPress={() => setFullScreenImageUri(null)}
          >
            <Image
              source={{ uri: fullScreenImageUri }}
              style={styles.fullScreenImage}
              resizeMode='contain'
            />
          </TouchableOpacity>
        </Modal>
      )}

      <Modal
        animationType='fade'
        transparent={true}
        visible={successModalVisible}
        onRequestClose={() => setSuccessModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.successIconContainer}>
              <MaterialIcons
                name='check-circle'
                size={50}
                color={COLORS.white}
              />
            </View>
            <Text style={styles.modalTitle}>Success</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setSuccessModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        animationType='fade'
        transparent={true}
        visible={errorModalVisible}
        onRequestClose={() => setErrorModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.errorIconContainer}>
              <MaterialIcons name='error' size={50} color={COLORS.white} />
            </View>
            <Text style={styles.modalTitle}>Error</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: COLORS.danger }]}
              onPress={() => setErrorModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        animationType='fade'
        transparent={true}
        visible={confirmDeleteVisible}
        onRequestClose={() => setConfirmDeleteVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirm Delete</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this item?
            </Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: COLORS.danger }]}
                onPress={() => setConfirmDeleteVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  { backgroundColor: COLORS.primary },
                ]}
                onPress={confirmDelete}
              >
                <Text style={styles.modalButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

export default TransactionDetailScreen
