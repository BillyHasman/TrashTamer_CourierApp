'use client'

import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { styles } from './LoginScreen.styles'
import { COLORS } from '../../styles/colors'
import { MaterialIcons } from '@expo/vector-icons'

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = () => {
    // Validate inputs
    if (!username.trim()) {
      alert('Please enter your username')
      return
    }
    if (!password.trim()) {
      alert('Please enter your password')
      return
    }

    // Navigate to main app
    navigation.replace('Main')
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
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowPassword(!showPassword)}
            >
              <MaterialIcons
                name={showPassword ? 'visibility' : 'visibility-off'}
                size={20}
                color={COLORS.darkGray}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.forgotPasswordContainer}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default LoginScreen
