import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from './context/AppContext';
import { useEffect, useState } from 'react';
import { View, Image, StyleSheet, Animated } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

// Keep the splash screen visible until we hide it
SplashScreen.preventAutoHideAsync();

function CustomSplashScreen() {
  const scaleValue = new Animated.Value(0.3);
  const opacityValue = new Animated.Value(0);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleValue, {
        toValue: 1,
        tension: 10,
        friction: 2,
        useNativeDriver: true,
      }),
      Animated.timing(opacityValue, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.splashContainer}>
      <Animated.View 
        style={[
          styles.logoContainer,
          {
            transform: [{ scale: scaleValue }],
            opacity: opacityValue,
          }
        ]}
      >
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Animated.Text style={[styles.splashText, { opacity: opacityValue }]}>
          MyWallet
        </Animated.Text>
      </Animated.View>
    </View>
  );
}

export default function RootLayout() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Hide the native splash screen after a very short delay
    setTimeout(() => {
      SplashScreen.hideAsync();
    }, 100); // Hide native splash after 100ms
    
    // Show custom splash for longer
    setTimeout(() => {
      setIsLoading(false);
    }, 2000); // Show custom splash for 2 seconds

  }, []);

  if (isLoading) {
    return <CustomSplashScreen />;
  }

  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="add-transaction" />
      </Stack>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#fff8e5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  splashText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#6F4F3D',
    letterSpacing: 1,
  },
});