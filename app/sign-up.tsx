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
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from './context/AppContext';
import CustomAlert from './components/CustomAlert';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function SignUpScreen() {
  const router = useRouter();
  const { setUserName } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error' | 'warning';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });
  const [loading, setLoading] = useState(false);

  // Detect platform for correct backend URL
  const API_URL =
    Platform.OS === 'web'
      ? 'http://localhost:3000/signup'
      : 'http://192.168.1.100:3000/signup'; // replace with your PC IP

  const showAlert = (
    type: 'success' | 'error' | 'warning',
    title: string,
    message: string
  ) => {
    setAlert({ visible: true, type, title, message });
  };

  const closeAlert = () => {
    setAlert(prev => ({ ...prev, visible: false }));
  };

  const handleSignUp = async () => {
    if (!name || !email || !password) {
      showAlert('error', 'Missing Information', 'Please fill all fields');
      return;
    }

    if (password.length < 8) {
      showAlert('warning', 'Weak Password', 'Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUserName(data.user.name);
        showAlert('success', 'Welcome!', 'Account created successfully!');
        setTimeout(() => router.replace('/dashboard'), 1500);
      } else {
        showAlert('error', 'Sign Up Failed', data.error || 'Something went wrong');
      }
    } catch (err) {
      console.error(err);
      showAlert('error', 'Network Error', 'Could not connect to server');
    } finally {
      setLoading(false);
    }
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
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.imageContainer}>
                <Image
                  source={require('@/assets/images/image1.png')}
                  style={styles.appImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Create your account to unlock full potential.</Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <View style={styles.formGroup}>
                <TextInput
                  style={styles.formInput}
                  placeholder="Full Name"
                  placeholderTextColor="#9ca3af"
                  value={name}
                  onChangeText={setName}
                />
              </View>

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

              <TouchableOpacity
                style={[styles.submitButton, loading && { opacity: 0.7 }]}
                onPress={handleSignUp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Sign Up</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.footerLink}>Log In</Text>
              </TouchableOpacity>
            </View>

            {/* Version */}
            <Text style={styles.versionNumber}>v1.0.0</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: { flex: 1, backgroundColor: '#fff8e5' },
  keyboardAvoidingView: { flex: 1 },
  scrollContainer: { flexGrow: 1, minHeight: screenHeight, paddingVertical: 20 },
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
  header: { alignItems: 'center', marginBottom: 20 },
  imageContainer: { width: '100%', marginBottom: 16 },
  appImage: { width: '100%', height: 400, borderRadius: 12 },
  title: { fontSize: 32, fontWeight: '700', color: '#6F4F3D', marginBottom: 8, textAlign: 'center' },
  subtitle: { color: '#6b7280', marginBottom: 8, textAlign: 'center', fontSize: 16 },
  form: { marginBottom: 16, width: '100%' },
  formGroup: { marginBottom: 12, width: '100%' },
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
  submitButton: { width: '100%', backgroundColor: '#6F4F3D', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitButtonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  footerText: { color: '#6b7280', fontSize: 14 },
  footerLink: { color: '#6F4F3D', fontWeight: '600' },
  versionNumber: { textAlign: 'center', color: '#6b7280', fontSize: 12, marginTop: 30, paddingTop: 15 },
});
