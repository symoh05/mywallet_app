import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from './context/AppContext';
import HamburgerMenu from './components/HamburgerMenu';
import CustomAlert from './components/CustomAlert';

// Default budget categories
const defaultCategories = [
  { id: 1, name: 'Food & Drinks', icon: 'fast-food', color: '#f59e0b', spent: 0, budget: 0 },
  { id: 2, name: 'Transportation', icon: 'car-sport', color: '#ef4444', spent: 0, budget: 0 },
  { id: 3, name: 'Shopping', icon: 'cart', color: '#8b5cf6', spent: 0, budget: 0 },
  { id: 4, name: 'Entertainment', icon: 'film', color: '#ec4899', spent: 0, budget: 0 },
  { id: 5, name: 'Bills', icon: 'receipt', color: '#06b6d4', spent: 0, budget: 0 },
  { id: 6, name: 'Health', icon: 'medical', color: '#10b981', spent: 0, budget: 0 },
];

export default function BudgetScreen() {
  const router = useRouter();
  const { transactions } = useApp();
  const [menuModal, setMenuModal] = useState({ visible: false });
  const [budgetModal, setBudgetModal] = useState({ visible: false, category: null });
  const [alert, setAlert] = useState({ visible: false, type: 'success', title: '', message: '' });
  const [budgetAmount, setBudgetAmount] = useState('');
  const [budgets, setBudgets] = useState(defaultCategories);

  // Calculate spent amounts from transactions
  const calculateSpentAmounts = () => {
    const categorySpent = transactions.reduce((acc, transaction) => {
      if (transaction.type === 'expense') {
        const category = transaction.category;
        acc[category] = (acc[category] || 0) + Math.abs(transaction.amount);
      }
      return acc;
    }, {} as Record<string, number>);

    return budgets.map(budget => ({
      ...budget,
      spent: categorySpent[budget.name] || 0
    }));
  };

  const updatedBudgets = calculateSpentAmounts();

  const handleMenuClick = () => {
    setMenuModal({ visible: true });
  };

  const closeMenu = () => {
    setMenuModal({ visible: false });
  };

  const openBudgetModal = (category: any) => {
    setBudgetModal({ visible: true, category });
    setBudgetAmount(category.budget ? category.budget.toString() : '');
  };

  const closeBudgetModal = () => {
    setBudgetModal({ visible: false, category: null });
    setBudgetAmount('');
  };

  const saveBudget = () => {
    if (!budgetAmount || isNaN(parseFloat(budgetAmount)) || parseFloat(budgetAmount) < 0) {
      showAlert('error', 'Invalid Amount', 'Please enter a valid budget amount');
      return;
    }

    const amount = parseFloat(budgetAmount);
    const category = budgetModal.category;

    if (category) {
      setBudgets(prev => prev.map(b => 
        b.id === category.id ? { ...b, budget: amount } : b
      ));
      
      showAlert('success', 'Budget Set!', `Budget for ${category.name} set to Ksh ${amount.toLocaleString()}`);
      closeBudgetModal();
    }
  };

  const showAlert = (type: 'success' | 'error' | 'warning', title: string, message: string) => {
    setAlert({ visible: true, type, title, message });
  };

  const closeAlert = () => {
    setAlert({ visible: false, type: 'success', title: '', message: '' });
  };

  // Calculate overall budget progress
  const totalBudget = updatedBudgets.reduce((sum, budget) => sum + budget.budget, 0);
  const totalSpent = updatedBudgets.reduce((sum, budget) => sum + budget.spent, 0);
  const overallProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const getProgressColor = (progress: number) => {
    if (progress < 70) return '#28a745';
    if (progress < 90) return '#ffc107';
    return '#dc3545';
  };

  const getProgressText = (progress: number) => {
    if (progress < 70) return 'On Track';
    if (progress < 90) return 'Warning';
    return 'Over Budget';
  };

  return (
    <View style={styles.container}>
      {/* Alerts */}
      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={closeAlert}
        duration={3000}
      />

      {/* Hamburger Menu */}
      <HamburgerMenu
        visible={menuModal.visible}
        onClose={closeMenu}
        currentScreen="budget"
      />

      {/* Set Budget Modal */}
      <Modal
        visible={budgetModal.visible}
        transparent={true}
        animationType="slide"
        onRequestClose={closeBudgetModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Set Budget for {budgetModal.category?.name}
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={closeBudgetModal}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Budget Amount (Ksh)</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="Enter budget amount"
                placeholderTextColor="#9ca3af"
                value={budgetAmount}
                onChangeText={setBudgetAmount}
                keyboardType="numeric"
                returnKeyType="done"
              />
            </View>

            {budgetModal.category && (
              <View style={styles.currentInfo}>
                <Text style={styles.currentInfoText}>
                  Current Spending: Ksh {budgetModal.category.spent?.toLocaleString()}
                </Text>
                {budgetModal.category.budget > 0 && (
                  <Text style={styles.currentInfoText}>
                    Previous Budget: Ksh {budgetModal.category.budget?.toLocaleString()}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={closeBudgetModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={saveBudget}
              >
                <Text style={styles.saveButtonText}>Save Budget</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.budgetContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#6F4F3D" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Budget Management</Text>
            <TouchableOpacity style={styles.menuButton} onPress={handleMenuClick}>
              <Ionicons name="menu" size={24} color="#6F4F3D" />
            </TouchableOpacity>
          </View>

          {/* Overall Budget Summary */}
          <View style={styles.overallCard}>
            <View style={styles.overallHeader}>
              <Text style={styles.overallTitle}>Monthly Budget Overview</Text>
              <View style={[styles.statusBadge, { backgroundColor: getProgressColor(overallProgress) }]}>
                <Text style={styles.statusText}>{getProgressText(overallProgress)}</Text>
              </View>
            </View>
            
            <View style={styles.overallNumbers}>
              <View style={styles.numberItem}>
                <Text style={styles.numberLabel}>Total Budget</Text>
                <Text style={styles.numberValue}>Ksh {totalBudget.toLocaleString()}</Text>
              </View>
              <View style={styles.numberItem}>
                <Text style={styles.numberLabel}>Total Spent</Text>
                <Text style={styles.numberValue}>Ksh {totalSpent.toLocaleString()}</Text>
              </View>
              <View style={styles.numberItem}>
                <Text style={styles.numberLabel}>Remaining</Text>
                <Text style={[styles.numberValue, { color: totalBudget - totalSpent >= 0 ? '#28a745' : '#dc3545' }]}>
                  Ksh {(totalBudget - totalSpent).toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressLabels}>
                <Text style={styles.progressLabel}>0</Text>
                <Text style={styles.progressLabel}>{Math.round(overallProgress)}%</Text>
                <Text style={styles.progressLabel}>100%</Text>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { 
                      width: `${Math.min(overallProgress, 100)}%`,
                      backgroundColor: getProgressColor(overallProgress)
                    }
                  ]} 
                />
              </View>
            </View>
          </View>

          {/* Budget Categories */}
          <View style={styles.categoriesSection}>
            <Text style={styles.sectionTitle}>Budget Categories</Text>
            <Text style={styles.sectionSubtitle}>Tap on a category to set your budget</Text>
            
            <View style={styles.categoriesList}>
              {updatedBudgets.map((category) => {
                const progress = category.budget > 0 ? (category.spent / category.budget) * 100 : 0;
                const remaining = category.budget - category.spent;
                const isOverBudget = category.spent > category.budget;

                return (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.categoryCard}
                    onPress={() => openBudgetModal(category)}
                  >
                    <View style={styles.categoryHeader}>
                      <View style={styles.categoryInfo}>
                        <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                          <Ionicons name={category.icon as any} size={20} color="white" />
                        </View>
                        <View>
                          <Text style={styles.categoryName}>{category.name}</Text>
                          <Text style={styles.categorySpent}>
                            Spent: Ksh {category.spent.toLocaleString()}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.budgetAmount}>
                        <Text style={styles.budgetLabel}>Budget</Text>
                        <Text style={styles.budgetValue}>
                          {category.budget > 0 ? `Ksh ${category.budget.toLocaleString()}` : 'Not set'}
                        </Text>
                      </View>
                    </View>

                    {category.budget > 0 && (
                      <View style={styles.progressSection}>
                        <View style={styles.progressLabels}>
                          <Text style={styles.progressText}>
                            Remaining: Ksh {Math.max(0, remaining).toLocaleString()}
                          </Text>
                          <Text style={[styles.progressPercentage, { color: getProgressColor(progress) }]}>
                            {Math.round(progress)}%
                          </Text>
                        </View>
                        <View style={styles.progressBar}>
                          <View 
                            style={[
                              styles.progressFill,
                              { 
                                width: `${Math.min(progress, 100)}%`,
                                backgroundColor: getProgressColor(progress)
                              }
                            ]} 
                          />
                        </View>
                        {isOverBudget && (
                          <Text style={styles.overBudgetText}>Over Budget!</Text>
                        )}
                      </View>
                    )}

                    {category.budget === 0 && (
                      <View style={styles.setBudgetPrompt}>
                        <Ionicons name="add-circle" size={16} color="#6b7280" />
                        <Text style={styles.setBudgetText}>Tap to set budget</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Budget Tips */}
          <View style={styles.tipsSection}>
            <Text style={styles.sectionTitle}>Budgeting Tips</Text>
            <View style={styles.tipsList}>
              <View style={styles.tipItem}>
                <Ionicons name="checkmark-circle" size={20} color="#28a745" />
                <Text style={styles.tipText}>Set realistic budgets based on your income</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="checkmark-circle" size={20} color="#28a745" />
                <Text style={styles.tipText}>Review your budgets monthly and adjust as needed</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="checkmark-circle" size={20} color="#28a745" />
                <Text style={styles.tipText}>Track your spending regularly to stay on target</Text>
              </View>
              <View style={styles.tipItem}>
                <Ionicons name="checkmark-circle" size={20} color="#28a745" />
                <Text style={styles.tipText}>Create emergency funds for unexpected expenses</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8e5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 5,
  },
  budgetContainer: {
    backgroundColor: '#fff8e5',
    borderRadius: 24,
    padding: 15,
    marginHorizontal: 'auto',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6F4F3D',
  },
  menuButton: {
    padding: 8,
  },
  overallCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  overallHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  overallTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  overallNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  numberItem: {
    alignItems: 'center',
  },
  numberLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  numberValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333333',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoriesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 15,
  },
  categoriesList: {
    gap: 12,
  },
  categoryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  categorySpent: {
    fontSize: 12,
    color: '#6b7280',
  },
  budgetAmount: {
    alignItems: 'flex-end',
  },
  budgetLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  budgetValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6F4F3D',
  },
  progressSection: {
    marginTop: 8,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  progressPercentage: {
    fontSize: 12,
    fontWeight: '600',
  },
  overBudgetText: {
    fontSize: 11,
    color: '#dc3545',
    fontWeight: '600',
    marginTop: 4,
  },
  setBudgetPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  setBudgetText: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  tipsSection: {
    marginBottom: 20,
  },
  tipsList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
    lineHeight: 20,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  amountInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333333',
  },
  currentInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  currentInfoText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#6F4F3D',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});