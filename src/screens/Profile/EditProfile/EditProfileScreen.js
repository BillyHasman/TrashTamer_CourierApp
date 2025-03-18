import React, { useState, useEffect } from 'react'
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
import { COLORS } from '../../../styles/colors'
import * as ImagePicker from 'expo-image-picker'
import DateTimePicker from '@react-native-community/datetimepicker'

const EditProfileScreen = ({ route, navigation }) => {
  const { profile } = route.params
  const [loading, setLoading] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [successModalVisible, setSuccessModalVisible] = useState(false)

  const [formData, setFormData] = useState({
    fullname: profile.fullname,
    email: profile.email,
    phone_number: profile.phone_number,
    address: profile.address,
    birth_date: new Date(profile.birth_date),
    profile_picture: profile.image,
  })

  useEffect(() => {
    // Set date picker theme color to match app's primary color
    if (Platform.OS === 'android') {
      // For Android, we need to set the accent color in the theme
      // This is done via the DateTimePicker props
    }
  }, [])

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    })
  }

  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || formData.birth_date
    setShowDatePicker(Platform.OS === 'ios')
    handleInputChange('birth_date', currentDate)
  }

  const pickImage = async () => {
    try {
      setImageLoading(true)

      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Sorry, we need camera roll permissions to change your profile picture.'
        )
        setImageLoading(false)
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled) {
        handleInputChange('profile_picture', result.assets[0].uri)
      }

      setImageLoading(false)
    } catch (error) {
      console.error('Error picking image:', error)
      setImageLoading(false)
      Alert.alert('Error', 'Failed to pick image. Please try again.')
    }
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

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Error', 'Please enter a valid email address')
      return false
    }

    if (!formData.phone_number.trim()) {
      Alert.alert('Error', 'Phone number is required')
      return false
    }

    if (!formData.address.trim()) {
      Alert.alert('Error', 'Address is required')
      return false
    }

    return true
  }

  const handleSubmit = () => {
    if (!validateForm()) return

    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      setLoading(false)
      setSuccessModalVisible(true)
    }, 1500)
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

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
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
        {/* Profile Image Section */}
        <View style={styles.profileImageSection}>
          <View style={styles.profileImageContainer}>
            {imageLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size='small' color={COLORS.primary} />
              </View>
            ) : (
              <Image
                source={{ uri: formData.profile_picture }}
                style={styles.profileImage}
              />
            )}
          </View>

          <TouchableOpacity
            style={styles.changePhotoButton}
            onPress={pickImage}
          >
            <MaterialIcons name='camera-alt' size={20} color={COLORS.white} />
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form Section */}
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
                value={formData.phone_number}
                onChangeText={(text) => handleInputChange('phone_number', text)}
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
                {formatDate(formData.birth_date)}
              </Text>
              <MaterialIcons
                name='arrow-drop-down'
                size={24}
                color={COLORS.darkGray}
              />
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={formData.birth_date}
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

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size='small' color={COLORS.white} />
          ) : (
            <>
              <MaterialIcons name='check' size={20} color={COLORS.white} />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Success Modal */}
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
    </View>
  )
}

export default EditProfileScreen
