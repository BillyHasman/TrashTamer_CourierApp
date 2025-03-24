'use client'

import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  View,
  Text,
  SafeAreaView,
  StatusBar,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
} from 'react-native'
import { styles } from './ProfileScreen.styles'
import { MaterialIcons } from '@expo/vector-icons'
import { COLORS } from '../../shared/styles/colors'
import courierService from '../../services/courierService'
import { setCourier } from '../../store/slice/courierSlice'

const ProfileScreen = ({ navigation }) => {
  const courier = useSelector((state) => state.courier.courier)
  const [signOutModalVisible, setSignOutModalVisible] = useState(false)
  const [imageModalVisible, setImageModalVisible] = useState(false) // State untuk modal gambar

  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()

  useEffect(() => {
    const fetchCourierData = async () => {
      if (!user?.courier?.id) {
        return
      }

      try {
        const data = await courierService.getCourierDataById(user.courier.id)
        dispatch(setCourier(data))
      } catch (error) {
        console.log('Failed to fetch courier data:', error)
      }
    }

    if (user?.courier?.id) {
      fetchCourierData()
    }
  }, [user, dispatch])

  const handleSignOut = () => {
    setSignOutModalVisible(true)
  }

  const confirmSignOut = () => {
    setSignOutModalVisible(false)
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    })
  }

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' }
    return new Date(dateString).toLocaleDateString(undefined, options)
  }

  if (!courier) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size='large' color={COLORS.primary} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor={COLORS.primary} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Text style={styles.headerSubtitle}>Manage your profile data</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileSection}>
          <TouchableOpacity
            style={styles.profileImageContainer}
            onPress={() => setImageModalVisible(true)}
          >
            <Image
              source={{
                uri: courier.imageUrl || 'https://via.placeholder.com/150',
              }}
              style={styles.profileImage}
            />
          </TouchableOpacity>

          <Text style={styles.profileName}>{courier.fullName}</Text>
          <Text style={styles.profileRole}>Courier</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.infoItem}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons name='email' size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{courier.email}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons name='phone' size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{courier.phoneNumber}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons
                name='location-on'
                size={20}
                color={COLORS.primary}
              />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>{courier.address}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIconContainer}>
              <MaterialIcons name='cake' size={20} color={COLORS.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Birth Date</Text>
              <Text style={styles.infoValue}>
                {formatDate(courier.birthDate)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={() => {
              navigation.navigate('EditProfile', { profile: courier })
            }}
          >
            <MaterialIcons name='edit' size={20} color={COLORS.white} />
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
          >
            <MaterialIcons name='logout' size={20} color={COLORS.danger} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Sign Out Confirmation Modal */}
      <Modal
        animationType='fade'
        transparent={true}
        visible={signOutModalVisible}
        onRequestClose={() => setSignOutModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalIconContainer}>
              <MaterialIcons name='logout' size={40} color={COLORS.white} />
            </View>
            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to sign out from your account?
            </Text>

            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setSignOutModalVisible(false)}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={confirmSignOut}
              >
                <Text style={styles.modalConfirmButtonText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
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
            source={{
              uri: courier.imageUrl || 'https://via.placeholder.com/150',
            }}
            style={styles.imageModalImage}
            resizeMode='contain'
          />
        </View>
      </Modal>
    </SafeAreaView>
  )
}

export default ProfileScreen
