import { StyleSheet } from 'react-native'
import { COLORS } from '../../shared/styles/colors'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: 150,
    height: 150,
    backgroundColor: COLORS.white,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  logo: {
    width: 100,
    height: 100,
    tintColor: COLORS.secondary,
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: 32,
    color: COLORS.white,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.8,
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    padding: 20,
  },
  footerText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.6,
    textAlign: 'center',
  },
})
