import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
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

export default function AddTransactionScreen() {
  const router = useRouter();
  const { addTransaction } = useApp();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [alert, setAlert] = useState<{ visible: boolean; type: 'success' | 'error' | 'warning'; title: string; message: string }>({
    visible: false,
    type: 'error',
    title: '',
    message: ''
  });

  const categories = [
    { name: 'Food & Drinks', icon: 'fast-food', color: '#f59e0b' },
    { name: 'Transportation', icon: 'car-sport', color: '#ef4444' },
    { name: 'Shopping', icon: 'cart', color: '#8b5cf6' },
    { name: 'Entertainment', icon: 'film', color: '#ec4899' },
    { name: 'Bills', icon: 'receipt', color: '#06b6d4' },
    { name: 'Health', icon: 'medical', color: '#10b981' },
    { name: 'Income', icon: 'cash', color: '#22c55e' },
    { name: 'Other', icon: 'ellipsis-horizontal', color: '#6b7280' },
  ];

  const handleAddTransaction = () => {
    if (!title || !amount || !category) {
      showAlert('error', 'Missing Information', 'Please fill all fields');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      showAlert('error', 'Invalid Amount', 'Please enter a valid amount');
      return;
    }

    const selectedCategory = categories.find(cat => cat.name === category);
    const transactionType = category === 'Income' ? 'income' : type;

    addTransaction({
      title,
      category,
      amount: transactionType === 'income' ? amountNum : -amountNum,
      date: 'Today',
      type: transactionType,
      icon: selectedCategory?.icon || 'ellipsis-horizontal',
      iconColor: getIconColor(selectedCategory?.color || '#6b7280'),
      textColor: selectedCategory?.color || '#6b7280',
    });

    showAlert('success', 'Transaction Added!', 'Your transaction has been added successfully!');
    
    setTimeout(() => {
      router.back();
    }, 1500);
  };

  const getIconColor = (color: string) => {
    // Create a lighter version of the color for background
    return color + '20'; // Add alpha channel for lighter background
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
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color="#6F4F3D" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Add Transaction</Text>
              <View style={styles.headerRight} />
            </View>

            {/* Transaction Type */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Transaction Type</Text>
              <View style={styles.typeContainer}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    type === 'expense' && styles.typeButtonActive,
                    { borderColor: type === 'expense' ? '#dc3545' : '#d1d5db' }
                  ]}
                  onPress={() => setType('expense')}
                >
                  <Ionicons 
                    name="arrow-down" 
                    size={20} 
                    color={type === 'expense' ? '#dc3545' : '#6b7280'} 
                  />
                  <Text style={[
                    styles.typeButtonText,
                    type === 'expense' && { color: '#dc3545' }
                  ]}>
                    Expense
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    type === 'income' && styles.typeButtonActive,
                    { borderColor: type === 'income' ? '#28a745' : '#d1d5db' }
                  ]}
                  onPress={() => setType('income')}
                >
                  <Ionicons 
                    name="arrow-up" 
                    size={20} 
                    color={type === 'income' ? '#28a745' : '#6b7280'} 
                  />
                  <Text style={[
                    styles.typeButtonText,
                    type === 'income' && { color: '#28a745' }
                  ]}>
                    Income
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Amount */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Amount</Text>
              <View style={styles.amountContainer}>
                <Text style={styles.currencySymbol}>Ksh</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="0.00"
                  placeholderTextColor="#9ca3af"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  returnKeyType="done"
                />
              </View>
            </View>

            {/* Title */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Title</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter transaction title"
                placeholderTextColor="#9ca3af"
                value={title}
                onChangeText={setTitle}
                returnKeyType="next"
              />
            </View>

            {/* Category */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category</Text>
              <View style={styles.categoriesGrid}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.name}
                    style={[
                      styles.categoryButton,
                      category === cat.name && {
                        backgroundColor: getIconColor(cat.color),
                        borderColor: cat.color,
                      }
                    ]}
                    onPress={() => setCategory(cat.name)}
                  >
                    <View style={[
                      styles.categoryIcon,
                      { backgroundColor: category === cat.name ? cat.color : '#f3f4f6' }
                    ]}>
                      <Ionicons 
                        name={cat.icon as any} 
                        size={16} 
                        color={category === cat.name ? 'white' : cat.color} 
                      />
                    </View>
                    <Text style={[
                      styles.categoryText,
                      category === cat.name && { color: cat.color, fontWeight: '600' }
                    ]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Add Button */}
            <TouchableOpacity style={styles.addButton} onPress={handleAddTransaction}>
              <Ionicons name="checkmark" size={20} color="white" />
              <Text style={styles.addButtonText}>Add Transaction</Text>
            </TouchableOpacity>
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
    paddingVertical: 20,
  },
  container: {
    backgroundColor: '#fff8e5',
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 'auto',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    minHeight: screenHeight - 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6F4F3D',
  },
  headerRight: {
    width: 40,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    backgroundColor: 'white',
  },
  typeButtonActive: {
    backgroundColor: 'white',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(111, 79, 61, 0.39)',
    paddingHorizontal: 16,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6F4F3D',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 24,
    fontWeight: '700',
    color: '#333333',
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(111, 79, 61, 0.39)',
    padding: 16,
    fontSize: 16,
    color: '#333333',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: 'white',
  },
  categoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  addButton: {
    backgroundColor: '#6F4F3D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  addButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});