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
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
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
  const [isImageFullScreen, setIsImageFullScreen] = useState(false)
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
        if (pickedEntry && pickedEntry.imageUrl) {
          setTimelineImageUrl(pickedEntry.imageUrl)
        }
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
    if (regex.test(value)) {
      setWeights((prevWeights) => ({
        ...prevWeights,
        [id]: value,
      }))

      const newWeight = parseFloat(value)
      if (!isNaN(newWeight)) {
        const detail = transactionData.details.find((d) => d.id === id)
        if (newWeight !== detail.weight) {
          setPendingWeights((prev) => ({
            ...prev,
            [id]: newWeight,
          }))
        } else {
          setPendingWeights((prev) => {
            const newPending = { ...prev }
            delete newPending[id]
            return newPending
          })
        }

        setTransactionData((prevData) => ({
          ...prevData,
          details: prevData.details.map((d) =>
            d.id === id ? { ...d, weight: newWeight } : d
          ),
        }))
      }
    }
  }

  const openMap = async (latitude, longitude) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
    const supported = await Linking.canOpenURL(url)
    if (supported) {
      await Linking.openURL(url)
    } else {
      setModalMessage(
        'Unable to open Google Maps. Please install Google Maps on your device.'
      )
      setErrorModalVisible(true)
    }
  }

  const handleDeleteItem = async (itemId) => {
    if (transactionData.details.length <= 1) {
      setModalMessage('Cannot delete the last item in the transaction.')
      setErrorModalVisible(true)
      setSuccessModalVisible(false)
      return
    }

    const item = transactionData.details.find((detail) => detail.id === itemId)
    setItemToDelete({ id: itemId, name: item.waste.name })
    setConfirmDeleteVisible(true)
  }

  const confirmDelete = () => {
    setConfirmDeleteVisible(false)

    setItemsToDelete((prev) => [...prev, itemToDelete])

    setTransactionData((prevData) => ({
      ...prevData,
      details: prevData.details.filter(
        (detail) => detail.id !== itemToDelete.id
      ),
    }))

    setWeights((prevWeights) => {
      const newWeights = { ...prevWeights }
      delete newWeights[itemToDelete.id]
      return newWeights
    })

    setPendingWeights((prevPending) => {
      const newPending = { ...prevPending }
      delete newPending[itemToDelete.id]
      return newPending
    })

    setModalMessage(
      `Item "${itemToDelete.name}" marked for deletion. It will be deleted when you click "Deliver to Station".`
    )
    setSuccessModalVisible(true)
    setErrorModalVisible(false)
    setItemToDelete(null)
  }

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync()
    if (permissionResult.granted === false) {
      setModalMessage('Camera permission is required to take a photo.')
      setErrorModalVisible(true)
      return
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    })

    if (!result.canceled) {
      setUploadedImage(result.assets[0].uri)
    }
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
        if (!uploadedImage) {
          setModalMessage(
            'Please upload an image before delivering to station.'
          )
          setErrorModalVisible(true)
          setIsLoading(false)
          return
        }

        if (transactionData.details.length === 0) {
          setModalMessage(
            'Cannot deliver to station: At least one item is required.'
          )
          setErrorModalVisible(true)
          setIsLoading(false)
          return
        }

        for (const item of itemsToDelete) {
          await retryRequest(() =>
            transactionService.deleteTransactionDetail(item.id)
          )
        }

        for (const [detailId, newWeight] of Object.entries(pendingWeights)) {
          await retryRequest(() =>
            transactionService.updateTransactionDetail(detailId, newWeight)
          )
        }

        const formData = new FormData()
        const requestBody = JSON.stringify({
          transactionId: transactionData.id,
          transactionStatus: 'PICKED',
        })
        formData.append('transactionStatusUpdateRequest', requestBody)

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
        if (pickedEntry && pickedEntry.imageUrl) {
          setTimelineImageUrl(pickedEntry.imageUrl)
        }

        setItemsToDelete([])
        setPendingWeights({})
        setUploadedImage(null)
      } else if (transactionData.transactionStatus === 'PICKED') {
        return
      }

      dispatch(
        updateTransactionStatus({
          transactionId: transactionData.id,
          status: newStatus,
        })
      )

      setTransactionData((prevData) => ({
        ...prevData,
        transactionStatus: newStatus,
      }))

      setModalMessage(
        `Transaction status updated to ${
          getStatusStyle(newStatus).text
        }! All changes have been saved.`
      )
      setSuccessModalVisible(true)
      setErrorModalVisible(false)
    } catch (error) {
      console.error('Error updating status or saving changes:', error)
      setModalMessage(
        error.message.includes('network')
          ? 'Network error: Please check your internet connection and try again.'
          : 'Failed to update transaction status or save changes.'
      )
      setErrorModalVisible(true)
      setSuccessModalVisible(false)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusStyle = (status) => {
    switch (status) {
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
          color: COLORS.primary,
          text: 'In Progress',
          indicatorColor: COLORS.primary,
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
            <View />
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

          {/* Full Name */}
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons name='person' size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>
                {transactionData.userResponse.fullName}
              </Text>
            </View>
          </View>

          {/* Address */}
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons
                name='location-on'
                size={20}
                color={COLORS.primary}
              />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>
                {transactionData.pickUpAddress}
              </Text>
              <TouchableOpacity
                style={styles.viewOnMapsButton}
                onPress={() =>
                  openMap(transactionData.latitude, transactionData.longitude)
                }
              >
                <MaterialIcons name='map' size={16} color={COLORS.primary} />
                <Text style={styles.viewOnMaps}>View on Maps</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Phone */}
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons name='phone' size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>
                {transactionData.userResponse.phoneNumber}
              </Text>
            </View>
          </View>

          {/* Request Date */}
          <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons name='event' size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Request Date</Text>
              <Text style={styles.infoValue}>
                {formatDate(transactionData.createdAt)}
              </Text>
            </View>
          </View>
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

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Point:</Text>
                <Text style={styles.detailValue}>{detail.waste.point}</Text>
              </View>

              <Text style={styles.detailDescription}>
                {detail.waste.description}
              </Text>
            </View>
          ))}
        </View>

        {transactionData.transactionStatus === 'SCHEDULED' && (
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

        {transactionData.transactionStatus === 'PROGRESS' && (
          <>
            {uploadedImage && (
              <View style={styles.imagePreviewContainer}>
                <Image
                  source={{ uri: uploadedImage }}
                  style={styles.imagePreview}
                />
              </View>
            )}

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

        {(transactionData.transactionStatus === 'PICKED' ||
          transactionData.transactionStatus === 'DONE') && (
          <>
            {timelineImageUrl && (
              <TouchableOpacity
                style={styles.imagePreviewContainer}
                onPress={() => setIsImageFullScreen(true)}
              >
                <Image
                  source={{ uri: timelineImageUrl }}
                  style={styles.imagePreview}
                />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.submitButton, styles.disabledButton]}
              disabled={true}
            >
              <MaterialIcons
                name='check-circle'
                size={20}
                color={COLORS.gray}
              />
              <Text style={[styles.submitButtonText, { color: COLORS.gray }]}>
                {transactionData.transactionStatus === 'PICKED'
                  ? 'Waiting for Approval from Admin'
                  : 'Transaction Completed'}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <Modal
        visible={isImageFullScreen}
        transparent={true}
        onRequestClose={() => setIsImageFullScreen(false)}
      >
        <TouchableOpacity
          style={styles.fullScreenImageContainer}
          onPress={() => setIsImageFullScreen(false)}
        >
          <Image
            source={{ uri: timelineImageUrl }}
            style={styles.fullScreenImage}
            resizeMode='contain'
          />
        </TouchableOpacity>
      </Modal>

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
              onPress={() => {
                setSuccessModalVisible(false)
                setErrorModalVisible(false)
                setModalMessage('')
              }}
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
              onPress={() => {
                setErrorModalVisible(false)
                setSuccessModalVisible(false)
                setModalMessage('')
              }}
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
