'use client'

import { useState } from 'react'
import { useDispatch } from 'react-redux'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
  Alert,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { styles } from './EditProfileScreen.styles'
import { COLORS } from '../../../shared/styles/colors'
import * as ImagePicker from 'expo-image-picker'
import DateTimePicker from '@react-native-community/datetimepicker'
import courierService from '../../../services/courierService'
import { setCourier } from '../../../store/slice/courierSlice'

const EditProfileScreen = ({ route, navigation }) => {
  const { profile } = route.params
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [successModalVisible, setSuccessModalVisible] = useState(false)
  const [imagePickerModalVisible, setImagePickerModalVisible] = useState(false)
  const [imageModalVisible, setImageModalVisible] = useState(false) // State untuk modal gambar
  const [tempImageUri, setTempImageUri] = useState(null)

  const [formData, setFormData] = useState({
    fullname: profile?.fullName || '',
    email: profile?.email || '',
    phoneNumber: profile?.phoneNumber || '',
    address: profile?.address || '',
    birthDate: profile?.birthDate ? new Date(profile?.birthDate) : new Date(),
    profile_picture: profile?.imageUrl || '',
  })

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    })
  }

  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || formData.birthDate
    setShowDatePicker(Platform.OS === 'ios')
    handleInputChange('birthDate', currentDate)
  }

  const validateForm = () => {
    if (!formData.fullname.trim()) {
      Alert.alert('Error', 'Full name is required')
      return false
    }

    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required')
      return false
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Error', 'Please enter a valid email address')
      return false
    }

    if (!formData.phoneNumber.trim()) {
      Alert.alert('Error', 'Phone number is required')
      return false
    }

    if (!formData.address.trim()) {
      Alert.alert('Error', 'Address is required')
      return false
    }

    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setLoading(true)

    const updatedData = {
      id: profile.id,
      fullName: formData.fullname,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      address: formData.address,
      birthDate: formData.birthDate.toISOString().split('T')[0],
    }

    try {
      if (!profile || !profile.id) {
        setLoading(false)
        Alert.alert('Error', 'Courier data not found.')
        return
      }

      const data = await courierService.updateCourierProfile(
        profile.id,
        updatedData
      )

      if (tempImageUri) {
        setIsUploading(true)
        const uri = tempImageUri
        const fileName = uri.split('/').pop() || 'profile-image.jpg'
        const match = /\.(\w+)$/.exec(fileName)
        const type = match ? `image/${match[1]}` : 'image/jpeg'

        const imageFormData = new FormData()
        imageFormData.append('id', profile.id)
        imageFormData.append('image', {
          uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
          name: fileName,
          type,
        })

        await courierService.updateCourierPictureProfile(
          profile.id,
          imageFormData
        )

        setFormData((prevData) => ({
          ...prevData,
          profile_picture: uri,
        }))
      }

      dispatch(setCourier({ ...data, imageUrl: tempImageUri || data.imageUrl }))
      setLoading(false)
      setIsUploading(false)
      setSuccessModalVisible(true)
    } catch (error) {
      setLoading(false)
      setIsUploading(false)
      Alert.alert('Update failed', 'There was an error updating your profile.')
    }
  }

  const pickImage = async (source) => {
    setImagePickerModalVisible(false)

    let permissionResult
    if (source === 'camera') {
      permissionResult = await ImagePicker.requestCameraPermissionsAsync()
    } else {
      permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    }

    if (permissionResult.status !== 'granted') {
      Alert.alert(
        'Permission required',
        `Please allow access to your ${
          source === 'camera' ? 'camera' : 'photo library'
        }.`
      )
      return
    }

    let result
    const options = {
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    }

    if (source === 'camera') {
      result = await ImagePicker.launchCameraAsync(options)
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options)
    }

    if (!result.canceled) {
      setTempImageUri(result.assets[0].uri)
    }
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor={COLORS.primary} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
        >
          <MaterialIcons name='arrow-back' size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileImageSection}>
          <TouchableOpacity
            style={styles.profileImageContainer}
            onPress={() => setImageModalVisible(true)} // Buka modal saat gambar diklik
          >
            {imageLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size='small' color={COLORS.primary} />
              </View>
            ) : (
              <Image
                source={{ uri: tempImageUri || formData.profile_picture }}
                style={styles.profileImage}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.changePhotoButton}
            onPress={() => setImagePickerModalVisible(true)}
            disabled={isUploading}
          >
            <MaterialIcons name='camera-alt' size={20} color={COLORS.white} />
            <Text style={styles.changePhotoText}>
              {isUploading ? 'Uploading...' : 'Change Photo'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formSection}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons
                name='person'
                size={20}
                color={COLORS.darkGray}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={formData.fullname}
                onChangeText={(text) => handleInputChange('fullname', text)}
                placeholder='Enter your full name'
                placeholderTextColor={COLORS.darkGray}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons
                name='email'
                size={20}
                color={COLORS.darkGray}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => handleInputChange('email', text)}
                placeholder='Enter your email'
                placeholderTextColor={COLORS.darkGray}
                keyboardType='email-address'
                autoCapitalize='none'
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons
                name='phone'
                size={20}
                color={COLORS.darkGray}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={formData.phoneNumber}
                onChangeText={(text) => handleInputChange('phoneNumber', text)}
                placeholder='Enter your phone number'
                placeholderTextColor={COLORS.darkGray}
                keyboardType='phone-pad'
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Address</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons
                name='location-on'
                size={20}
                color={COLORS.darkGray}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.address}
                onChangeText={(text) => handleInputChange('address', text)}
                placeholder='Enter your address'
                placeholderTextColor={COLORS.darkGray}
                multiline
                numberOfLines={3}
                textAlignVertical='top'
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Birth Date</Text>
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={() => setShowDatePicker(true)}
            >
              <MaterialIcons
                name='event'
                size={20}
                color={COLORS.darkGray}
                style={styles.inputIcon}
              />
              <Text style={styles.dateText}>
                {formatDate(formData.birthDate)}
              </Text>
              <MaterialIcons
                name='arrow-drop-down'
                size={24}
                color={COLORS.darkGray}
              />
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={formData.birthDate}
                mode='date'
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date()}
                themeVariant='light'
                textColor={COLORS.primary}
                accentColor={COLORS.primary}
                style={{ backgroundColor: COLORS.primary }}
              />
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSubmit}
          disabled={loading || isUploading}
        >
          {loading || isUploading ? (
            <ActivityIndicator size='small' color={COLORS.white} />
          ) : (
            <>
              <MaterialIcons name='check' size={20} color={COLORS.white} />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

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
            <Text style={styles.modalTitle}>Profile Updated</Text>
            <Text style={styles.modalMessage}>
              Your profile has been updated successfully!
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setSuccessModalVisible(false)
                navigation.goBack()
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
        visible={imagePickerModalVisible}
        onRequestClose={() => setImagePickerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.imagePickerModalContainer}>
            <Text style={styles.imagePickerModalTitle}>
              Update Profile Picture
            </Text>
            <Text style={styles.imagePickerModalSubtitle}>
              Choose an option to update your profile picture
            </Text>

            <View style={styles.imagePickerOptions}>
              <TouchableOpacity
                style={styles.imagePickerOption}
                onPress={() => pickImage('camera')}
              >
                <View style={styles.imagePickerIconContainer}>
                  <MaterialIcons
                    name='camera-alt'
                    size={28}
                    color={COLORS.white}
                  />
                </View>
                <Text style={styles.imagePickerOptionText}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.imagePickerOption}
                onPress={() => pickImage('gallery')}
              >
                <View
                  style={[
                    styles.imagePickerIconContainer,
                    { backgroundColor: COLORS.info },
                  ]}
                >
                  <MaterialIcons
                    name='photo-library'
                    size={28}
                    color={COLORS.white}
                  />
                </View>
                <Text style={styles.imagePickerOptionText}>
                  Choose from Gallery
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setImagePickerModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Image Preview Modal */}
      <Modal
        animationType='fade'
        transparent={true}
        visible={imageModalVisible}
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.imageModalOverlay}>
          <TouchableOpacity
            style={styles.imageModalCloseButton}
            onPress={() => setImageModalVisible(false)}
          >
            <MaterialIcons name='close' size={30} color={COLORS.white} />
          </TouchableOpacity>
          <Image
            source={{ uri: tempImageUri || formData.profile_picture }}
            style={styles.imageModalImage}
            resizeMode='contain'
          />
        </View>
      </Modal>
    </View>
  )
}

export default EditProfileScreen
