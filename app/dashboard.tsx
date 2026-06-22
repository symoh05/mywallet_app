import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Modal,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from './context/AppContext';
import CustomAlert from './components/CustomAlert';

export default function DashboardScreen() {
  const router = useRouter();
  const { userName, transactions, deleteTransaction } = useApp();
  const [alert, setAlert] = useState<{ 
    visible: boolean; 
    type: 'success' | 'error' | 'warning'; 
    title: string; 
    message: string;
  }>({
    visible: false,
    type: 'error',
    title: '',
    message: ''
  });

  const [deleteModal, setDeleteModal] = useState<{
    visible: boolean;
    transactionId: number | null;
    transactionTitle: string;
  }>({
    visible: false,
    transactionId: null,
    transactionTitle: ''
  });

  const [logoutModal, setLogoutModal] = useState({
    visible: false,
  });

  const [menuModal, setMenuModal] = useState({
    visible: false,
  });

  const [refreshing, setRefreshing] = useState(false);

  // Calculate totals
  const calculateTotals = () => {
    let totalIncome = 0;
    let totalExpenses = 0;
    
    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += Math.abs(transaction.amount);
      }
    });
    
    const totalBalance = totalIncome - totalExpenses;
    return { totalBalance, totalIncome, totalExpenses };
  };

  const { totalBalance, totalIncome, totalExpenses } = calculateTotals();

  // Pull to refresh function
  const onRefresh = () => {
    setRefreshing(true);
    
    // Simulate API call or data refresh
    setTimeout(() => {
      setRefreshing(false);
      showAlert('success', 'Refreshed!', 'Transactions updated successfully!');
    }, 1500);
  };

  const handleDeleteClick = (transactionId: number, transactionTitle: string) => {
    setDeleteModal({
      visible: true,
      transactionId,
      transactionTitle
    });
  };

  const confirmDelete = () => {
    if (deleteModal.transactionId) {
      deleteTransaction(deleteModal.transactionId);
      setDeleteModal({
        visible: false,
        transactionId: null,
        transactionTitle: ''
      });
      showAlert('success', 'Deleted!', 'Transaction deleted successfully!');
    }
  };

  const cancelDelete = () => {
    setDeleteModal({
      visible: false,
      transactionId: null,
      transactionTitle: ''
    });
  };

  const handleLogoutClick = () => {
    setLogoutModal({ visible: true });
  };

  const confirmLogout = () => {
    setLogoutModal({ visible: false });
    router.replace('/');
    showAlert('success', 'Goodbye!', 'You have been logged out successfully!');
  };

  const cancelLogout = () => {
    setLogoutModal({ visible: false });
  };

  const handleMenuClick = () => {
    setMenuModal({ visible: true });
  };

  const closeMenu = () => {
    setMenuModal({ visible: false });
  };

  const navigateTo = (screen: string) => {
    closeMenu();
    router.push(screen);
  };

  const showAlert = (type: 'success' | 'error' | 'warning', title: string, message: string) => {
    setAlert({ visible: true, type, title, message });
  };

  const closeAlert = () => {
    setAlert(prev => ({ ...prev, visible: false }));
  };

  return (
    <View style={styles.container}>
      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={closeAlert}
        duration={3000}
      />
      
      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModal.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelDelete}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={[styles.modalIcon, { backgroundColor: '#fef3c7' }]}>
                <Ionicons name="warning" size={24} color="#f59e0b" />
              </View>
              <Text style={styles.modalTitle}>Delete Transaction</Text>
            </View>
            
            <Text style={styles.modalMessage}>
              Are you sure you want to delete "{deleteModal.transactionTitle}"? This action cannot be undone.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={cancelDelete}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmDeleteButton}
                onPress={confirmDelete}
              >
                <Ionicons name="trash-outline" size={18} color="white" />
                <Text style={styles.confirmDeleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={logoutModal.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelLogout}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={[styles.modalIcon, { backgroundColor: '#fedbdbff' }]}>
                <Ionicons name="log-out-outline" size={24} color="#f63b3bff" />
              </View>
              <Text style={styles.modalTitle}>Logout</Text>
            </View>
            
            <Text style={styles.modalMessage}>
              Are you sure you want to logout? You'll need to sign in again to access your account.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={cancelLogout}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.confirmLogoutButton}
                onPress={confirmLogout}
              >
                <Ionicons name="log-out-outline" size={18} color="white" />
                <Text style={styles.confirmLogoutButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Hamburger Menu Modal */}
      <Modal
        visible={menuModal.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <View style={styles.menuOverlay}>
          <View style={styles.menuContent}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>MyWallet</Text>
              <TouchableOpacity style={styles.closeMenuButton} onPress={closeMenu}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.menuItems}>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => navigateTo('/dashboard')}
              >
                <Ionicons name="home" size={20} color="#6F4F3D" />
                <Text style={styles.menuItemText}>Dashboard</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => navigateTo('/statistics')}
              >
                <Ionicons name="stats-chart" size={20} color="#6F4F3D" />
                <Text style={styles.menuItemText}>Statistics</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => navigateTo('/add-transaction')}
              >
                <Ionicons name="add-circle" size={20} color="#6F4F3D" />
                <Text style={styles.menuItemText}>Add Transaction</Text>
              </TouchableOpacity>

              {/* Placeholder for future pages */}
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => showAlert('info', 'Coming Soon', 'This feature is coming soon!')}
              >
                <Ionicons name="calendar" size={20} color="#9ca3af" />
                <Text style={[styles.menuItemText, { color: '#9ca3af' }]}>Budget</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => showAlert('info', 'Coming Soon', 'This feature is coming soon!')}
              >
                <Ionicons name="document-text" size={20} color="#9ca3af" />
                <Text style={[styles.menuItemText, { color: '#9ca3af' }]}>Reports</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => showAlert('info', 'Coming Soon', 'This feature is coming soon!')}
              >
                <Ionicons name="settings" size={20} color="#9ca3af" />
                <Text style={[styles.menuItemText, { color: '#9ca3af' }]}>Settings</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity 
                style={styles.menuItem}
                onPress={handleLogoutClick}
              >
                <Ionicons name="log-out-outline" size={20} color="#dc3545" />
                <Text style={[styles.menuItemText, { color: '#dc3545' }]}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Fixed Header Section */}
      <View style={styles.fixedHeader}>
        <View style={styles.dashboardContainer}>
          {/* Dashboard Header */}
          <View style={styles.dashboardHeader}>
            <View style={styles.headerLeft}>
              <Image
                source={require('@/assets/images/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <View style={styles.welcomeText}>
                <Text style={styles.welcomeLabel}>Welcome,</Text>
                <Text style={styles.username}>{userName}</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.addButton} onPress={() => router.push('/add-transaction')}>
                <Ionicons name="add" size={16} color="white" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuButton} onPress={handleMenuClick}>
                <Ionicons name="menu" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <Text style={styles.balanceTitle}>Total Balance</Text>
            <Text style={styles.balanceAmount}>Ksh {totalBalance.toLocaleString()}</Text>
            <View style={styles.balanceStats}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Income</Text>
                <Text style={[styles.statAmount, styles.incomeColor]}>Ksh {totalIncome.toLocaleString()}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Expenses</Text>
                <Text style={[styles.statAmount, styles.expenseColor]}>Ksh {totalExpenses.toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* Section Title */}
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
        </View>
      </View>

      {/* Scrollable Transactions Section with Pull to Refresh */}
      <ScrollView 
        style={styles.scrollableSection}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6F4F3D']}
            tintColor="#6F4F3D"
          />
        }
      >
        <View style={styles.dashboardContainer}>
          <View style={styles.transactionsList}>
            {transactions.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={48} color="#9ca3af" />
                <Text style={styles.emptyStateText}>No transactions yet</Text>
                <Text style={styles.emptyStateSubtext}>Add your first transaction to get started</Text>
              </View>
            ) : (
              transactions.map(transaction => {
                const isIncome = transaction.type === 'income';
                const amountClass = isIncome ? styles.incomeColor : styles.expenseColor;
                const amountSign = isIncome ? '+' : '-';
                const amountDisplay = isIncome ? transaction.amount : Math.abs(transaction.amount);

                return (
                  <View key={transaction.id} style={styles.transactionCard}>
                    <View style={[styles.transactionIcon, { backgroundColor: transaction.iconColor }]}>
                      <Ionicons name={transaction.icon as any} size={20} color={transaction.textColor} />
                    </View>
                    <View style={styles.transactionContent}>
                      <Text style={styles.transactionTitle}>{transaction.title}</Text>
                      <Text style={styles.transactionCategory}>{transaction.category}</Text>
                    </View>
                    <View style={styles.transactionRight}>
                      <View style={styles.amountDateContainer}>
                        <Text style={[styles.transactionAmount, amountClass]}>
                          {amountSign}Ksh {amountDisplay.toLocaleString()}
                        </Text>
                        <Text style={styles.transactionDate}>{transaction.date}</Text>
                      </View>
                      <View style={styles.deleteSection}>
                        <View style={styles.separatorLine} />
                        <TouchableOpacity 
                          style={styles.deleteIconButton} 
                          onPress={() => handleDeleteClick(transaction.id, transaction.title)}
                        >
                          <Ionicons name="trash-outline" size={18} color="#dc3545" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* Version Number */}
          <Text style={styles.versionNumber}>MyWallet v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Custom Refresh Indicator */}
      {refreshing && (
        <View style={styles.customRefreshContainer}>
          <View style={styles.refreshContent}>
            <ActivityIndicator size="large" color="#6F4F3D" />
            <Text style={styles.refreshText}>Updating transactions...</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8e5',
  },
  // Fixed header section
  fixedHeader: {
    backgroundColor: '#fff8e5',
    borderBottomWidth: 1,
    paddingTop: 20,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 10,
  },
  // Scrollable section
  scrollableSection: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 15,
    paddingBottom: 20,
  },
  dashboardContainer: {
    backgroundColor: '#fff8e5',
    paddingHorizontal: 15,
    marginHorizontal: 'auto',
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logo: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  welcomeText: {
    flexDirection: 'column',
  },
  welcomeLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  username: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addButton: {
    backgroundColor: '#6F4F3D',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  menuButton: {
    padding: 6,
    borderRadius: 8,
  },
  balanceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  balanceTitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 15,
  },
  balanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 3,
  },
  statAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  incomeColor: {
    color: '#28a745',
  },
  expenseColor: {
    color: '#dc3545',
  },
  statDivider: {
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  transactionsList: {
    gap: 8,
    minHeight: 100,
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionContent: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  transactionCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  transactionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amountDateContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  deleteSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  separatorLine: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
  },
  deleteIconButton: {
    padding: 6,
    borderRadius: 6,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: 'white',
    borderRadius: 12,
    marginTop: 20,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 12,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  versionNumber: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 12,
    marginTop: 20,
    paddingTop: 15,
  },
  // Menu Styles
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingTop: 60,
  },
  menuContent: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6F4F3D',
  },
  closeMenuButton: {
    padding: 4,
  },
  menuItems: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    flex: 1,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 12,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  modalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
  },
  modalMessage: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  confirmDeleteButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#dc3545',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 100,
    justifyContent: 'center',
  },
  confirmDeleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  confirmLogoutButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f63b3bff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 100,
    justifyContent: 'center',
  },
  confirmLogoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  // Refresh Styles
  customRefreshContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: 20,
  },
  refreshContent: {
    backgroundColor: '#d4edda',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#c3e6cb',
  },
  refreshText: {
    fontSize: 14,
    color: '#155724',
    fontWeight: '500',
  },
});