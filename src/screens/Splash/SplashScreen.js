'use client'

import { useEffect } from 'react'
import { View, Image, Animated, Easing, Text, StatusBar } from 'react-native'
import { COLORS } from '../../shared/styles/colors'
import { styles } from './SplashScreen.styles'

const SplashScreen = ({ navigation }) => {
  const logoOpacity = new Animated.Value(0)
  const logoScale = new Animated.Value(0.3)
  const textOpacity = new Animated.Value(0)

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease),
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.5)),
        }),
      ]),

      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start()

    const timer = setTimeout(() => {
      navigation.replace('Login')
    }, 2500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle='light-content' />

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Image
            source={require('../../../assets/logo.png')}
            style={styles.logo}
            resizeMode='contain'
          />
        </Animated.View>

        <Animated.View style={{ opacity: textOpacity }}>
          <Text style={styles.title}>TrashTamer</Text>
          <Text style={styles.subtitle}>Tame Your Trash, Save The Earth</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2025 TrashTamer</Text>
      </View>
    </View>
  )
}

export default SplashScreen
