import React, { useEffect, useRef } from 'react'
import { View, Animated, Easing, Text } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { styles } from './Loading.styles'
import { COLORS } from '../../../shared/styles/colors'

const Loading = ({
  fullScreen = true,
  size = 'large',
  text = 'Loading...',
  showText = true,
  backgroundColor = 'rgba(0, 0, 0, 0.4)',
}) => {
  // Animation values
  const rotateAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.8)).current
  const opacityAnim = useRef(new Animated.Value(0)).current

  // Icon size based on the size prop
  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 30
      case 'medium':
        return 45
      case 'large':
        return 60
      default:
        return 45
    }
  }

  useEffect(() => {
    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start()

    // Pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 800,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start()

    // Fade in animation
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start()
  }, [])

  // Interpolate rotation value
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  // Container style based on fullScreen prop
  const containerStyle = fullScreen
    ? [styles.fullScreenContainer, { backgroundColor }]
    : styles.inlineContainer

  return (
    <View style={containerStyle}>
      <Animated.View
        style={[
          styles.loaderContainer,
          {
            opacity: opacityAnim,
            transform: [{ rotate: spin }, { scale: scaleAnim }],
          },
        ]}
      >
        <MaterialIcons
          name='autorenew'
          size={getIconSize()}
          color={COLORS.primary}
        />
      </Animated.View>

      {showText && (
        <Animated.Text style={[styles.loadingText, { opacity: opacityAnim }]}>
          {text}
        </Animated.Text>
      )}
    </View>
  )
}

export default Loading
