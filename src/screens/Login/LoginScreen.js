'use client'

import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { setCredentials } from '../../store/slice/authSlice'
import {
  ActivityIndicator,
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import authService from '../../services/authService'
import { MaterialIcons } from '@expo/vector-icons'
import { styles } from './LoginScreen.styles'
import { COLORS } from '../../shared/styles/colors'
import courierService from '../../services/courierService'

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorModalVisible, setErrorModalVisible] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const dispatch = useDispatch()

  const handleLogin = async () => {
    const trimmedUsername = username.trim()
    const trimmedPassword = password.trim()

    if (!trimmedUsername) {
      setErrorMessage('Please enter your username')
      setErrorModalVisible(true)
      return
    }
    if (!trimmedPassword) {
      setErrorMessage('Please enter your password')
      setErrorModalVisible(true)
      return
    }

    setIsLoading(true)

    try {
      const token = await authService.login(trimmedUsername, trimmedPassword)

      const courierData = await courierService.getCourierData()
      const courier = courierData.find(
        (item) =>
          item.userAccount.username === trimmedUsername &&
          item.userAccount.userRole === 'COURIER'
      )

      if (!courier) {
        setIsLoading(false)
        setErrorMessage(
          'You do not have the required role to access this application.'
        )
        setErrorModalVisible(true)
        return
      }

      const user = {
        username: trimmedUsername,
        role: courier.userAccount.userRole,
        courier,
      }
      dispatch(setCredentials({ token, user }))

      setIsLoading(false)
      navigation.replace('Main')
    } catch (error) {
      setIsLoading(false)
      setErrorMessage('Invalid username or password')
      setErrorModalVisible(true)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : null}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <StatusBar backgroundColor={COLORS.primary} barStyle='light-content' />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.logo}
              resizeMode='contain'
            />
          </View>
          <Text style={styles.headerTitle}>Welcome Back</Text>
          <Text style={styles.headerSubtitle}>
            Back on Duty? Sign In to Start!
          </Text>
        </View>
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <MaterialIcons
              name='person'
              size={20}
              color={COLORS.darkGray}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder='Username'
              placeholderTextColor={COLORS.darkGray}
              value={username}
              onChangeText={setUsername}
              autoCapitalize='none'
              editable={!isLoading}
            />
          </View>
          <View style={styles.inputContainer}>
            <MaterialIcons
              name='lock'
              size={20}
              color={COLORS.darkGray}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder='Password'
              placeholderTextColor={COLORS.darkGray}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              editable={!isLoading}
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              <MaterialIcons
                name={showPassword ? 'visibility' : 'visibility-off'}
                size={20}
                color={COLORS.darkGray}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.forgotPasswordContainer}>
            {/* <Text style={styles.forgotPasswordText}>Forgot Password?</Text> */}
          </View>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size='small' color={COLORS.white} />
            ) : (
              <Text style={styles.loginButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Error Modal */}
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
            <Text style={styles.modalTitle}>Login Failed</Text>
            <Text style={styles.modalMessage}>{errorMessage}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setErrorModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  )
}

export default LoginScreen
