import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from './context/AppContext';
import CustomAlert from './components/CustomAlert';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function SignInScreen() {
  const router = useRouter();
  const { setUserName } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [alert, setAlert] = useState<{ visible: boolean; type: 'success' | 'error' | 'warning'; title: string; message: string }>({
    visible: false,
    type: 'error',
    title: '',
    message: ''
  });

  const handleSignIn = () => {
    if (!email || !password) {
      showAlert('error', 'Missing Information', 'Please fill all fields');
      return;
    }

    // Simulate authentication
    setUserName(email.split('@')[0]); // Use part of email as username
    showAlert('success', 'Welcome Back!', 'Signed in successfully!');
    
    setTimeout(() => {
      router.replace('/dashboard');
    }, 1500);
  };

  const showAlert = (type: 'success' | 'error' | 'warning', title: string, message: string) => {
    setAlert({ visible: true, type, title, message });
  };

  const closeAlert = () => {
    setAlert(prev => ({ ...prev, visible: false }));
  };

  return (
    <View style={styles.fullScreenContainer}>
      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={closeAlert}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authCard}>
            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.imageContainer}>
                <Image
                  source={require('@/assets/images/image2.png')}
                  style={styles.appImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>Sign in to your account to continue.</Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <View style={styles.formGroup}>
                <TextInput
                  style={styles.formInput}
                  placeholder="Email Address"
                  placeholderTextColor="#9ca3af"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <TextInput
                  style={styles.formInput}
                  placeholder="Password"
                  placeholderTextColor="#9ca3af"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity style={styles.submitButton} onPress={handleSignIn}>
                <Text style={styles.submitButtonText}>Sign In</Text>
              </TouchableOpacity>
            </View>

            {/* Footer Link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/sign-up')}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            {/* Version Number */}
            <Text style={styles.versionNumber}>v1.0.0</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#fff8e5',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    minHeight: screenHeight,
    paddingVertical: 20,
  },
  authCard: {
    backgroundColor: '#fff8e5',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 'auto',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    minHeight: screenHeight - 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  imageContainer: {
    width: '100%',
    marginBottom: 16,
  },
  appImage: {
    width: '100%',
    height: 400,
    borderRadius: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6F4F3D',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#6b7280',
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 16,
  },
  form: {
    marginBottom: 16,
    width: '100%',
  },
  formGroup: {
    marginBottom: 12,
    width: '100%',
  },
  formInput: {
    width: '100%',
    padding: 16,
    fontSize: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(111, 79, 61, 0.39)',
    color: '#333333',
  },
  submitButton: {
    width: '100%',
    backgroundColor: '#6F4F3D',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  footerText: {
    color: '#6b7280',
    fontSize: 14,
  },
  footerLink: {
    color: '#6F4F3D',
    fontWeight: '600',
  },
  versionNumber: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 12,
    marginTop: 30,
    paddingTop: 15,
  },
});