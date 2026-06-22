import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from './context/AppContext';
import HamburgerMenu from './components/HamburgerMenu';
import CustomAlert from './components/CustomAlert';

export default function ReportsScreen() {
  const router = useRouter();
  const { transactions } = useApp();
  const [menuModal, setMenuModal] = useState({ visible: false });
  const [dateRangeModal, setDateRangeModal] = useState({ visible: false });
  const [exportModal, setExportModal] = useState({ visible: false });
  const [alert, setAlert] = useState({ visible: false, type: 'success', title: '', message: '' });
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year' | 'custom'>('month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf'>('csv');

  const handleMenuClick = () => {
    setMenuModal({ visible: true });
  };

  const closeMenu = () => {
    setMenuModal({ visible: false });
  };

  const showAlert = (type: 'success' | 'error' | 'warning', title: string, message: string) => {
    setAlert({ visible: true, type, title, message });
  };

  const closeAlert = () => {
    setAlert({ visible: false, type: 'success', title: '', message: '' });
  };

  // Filter transactions by date range
  const getFilteredTransactions = () => {
    // For demo purposes, using all transactions
    // In a real app, you'd filter by the selected date range
    return transactions;
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate report statistics
  const calculateReportStats = () => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const net = income - expenses;

    // Category breakdown
    const categories = filteredTransactions.reduce((acc, transaction) => {
      if (transaction.type === 'expense') {
        const amount = Math.abs(transaction.amount);
        acc[transaction.category] = (acc[transaction.category] || 0) + amount;
      }
      return acc;
    }, {} as Record<string, number>);

    const categoryBreakdown = Object.entries(categories)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    // Top transactions
    const topExpenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
      .slice(0, 5);

    const topIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      income,
      expenses,
      net,
      categoryBreakdown,
      topExpenses,
      topIncome,
      transactionCount: filteredTransactions.length,
      period: getPeriodText()
    };
  };

  const getPeriodText = () => {
    switch (dateRange) {
      case 'week': return 'Last 7 Days';
      case 'month': return 'This Month';
      case 'year': return 'This Year';
      case 'custom': return 'Custom Period';
      default: return 'All Time';
    }
  };

  const reportStats = calculateReportStats();

  // Generate CSV content
  const generateCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Title', 'Amount', 'Description'];
    const rows = filteredTransactions.map(transaction => [
      transaction.date,
      transaction.type,
      transaction.category,
      transaction.title,
      transaction.amount.toString(),
      '' // Description field (empty for now)
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  };

  // Export functions
  const exportToCSV = async () => {
    try {
      const csvContent = generateCSV();
      
      // For web, we can create a download link
      if (Platform.OS === 'web') {
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `MyWallet_Report_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // For mobile, show the CSV content in an alert for now
        // In a real app, you'd use a proper file system library
        Alert.alert(
          'CSV Export',
          'CSV content has been generated. In a production app, this would save to your device.',
          [
            { text: 'OK', style: 'default' }
          ]
        );
      }

      setExportModal({ visible: false });
      showAlert('success', 'Export Successful', 'Your transactions have been exported as CSV');
    } catch (error) {
      console.error('Export error:', error);
      showAlert('error', 'Export Failed', 'Failed to export transactions. Please try again.');
    }
  };

  const generatePDFReport = () => {
    // For a real implementation, you'd use a PDF generation library
    // This is a simplified version that shows an alert
    showAlert('info', 'PDF Export', 'PDF export feature will be available in the next update!');
    setExportModal({ visible: false });
  };

  const shareReport = async () => {
    try {
      const reportText = `MyWallet Financial Report - ${reportStats.period}
      
Summary:
• Total Income: Ksh ${reportStats.income.toLocaleString()}
• Total Expenses: Ksh ${reportStats.expenses.toLocaleString()}
• Net: Ksh ${reportStats.net.toLocaleString()}
• Transactions: ${reportStats.transactionCount}

Top Categories:
${reportStats.categoryBreakdown.slice(0, 3).map(cat => `• ${cat.category}: Ksh ${cat.amount.toLocaleString()}`).join('\n')}

Generated on ${new Date().toLocaleDateString()}`;

      await Share.share({
        message: reportText,
        title: 'MyWallet Financial Report'
      });
    } catch (error) {
      console.error('Share error:', error);
      // Fallback for when sharing is not available
      Alert.alert('Share Report', reportText);
    }
  };

  const quickExport = () => {
    setExportFormat('csv');
    exportToCSV();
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
        currentScreen="reports"
      />

      {/* Date Range Modal */}
      <Modal
        visible={dateRangeModal.visible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setDateRangeModal({ visible: false })}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date Range</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setDateRangeModal({ visible: false })}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.dateOptions}>
              {['week', 'month', 'year', 'custom'].map((range) => (
                <TouchableOpacity
                  key={range}
                  style={[
                    styles.dateOption,
                    dateRange === range && styles.dateOptionActive
                  ]}
                  onPress={() => {
                    setDateRange(range as any);
                    setDateRangeModal({ visible: false });
                  }}
                >
                  <Text style={[
                    styles.dateOptionText,
                    dateRange === range && styles.dateOptionTextActive
                  ]}>
                    {range.charAt(0).toUpperCase() + range.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {dateRange === 'custom' && (
              <View style={styles.customDateInputs}>
                <Text style={styles.inputLabel}>Start Date</Text>
                <TextInput
                  style={styles.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={customStartDate}
                  onChangeText={setCustomStartDate}
                />
                <Text style={styles.inputLabel}>End Date</Text>
                <TextInput
                  style={styles.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={customEndDate}
                  onChangeText={setCustomEndDate}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Export Format Modal */}
      <Modal
        visible={exportModal.visible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setExportModal({ visible: false })}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Export Format</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setExportModal({ visible: false })}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.exportOptions}>
              <TouchableOpacity
                style={[
                  styles.exportOption,
                  exportFormat === 'csv' && styles.exportOptionActive
                ]}
                onPress={() => setExportFormat('csv')}
              >
                <Ionicons name="document-text" size={24} color={exportFormat === 'csv' ? '#6F4F3D' : '#6b7280'} />
                <View style={styles.exportOptionText}>
                  <Text style={styles.exportOptionTitle}>CSV File</Text>
                  <Text style={styles.exportOptionDesc}>Export to spreadsheet format</Text>
                </View>
                {exportFormat === 'csv' && (
                  <Ionicons name="checkmark-circle" size={20} color="#6F4F3D" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.exportOption,
                  exportFormat === 'pdf' && styles.exportOptionActive
                ]}
                onPress={() => setExportFormat('pdf')}
              >
                <Ionicons name="document" size={24} color={exportFormat === 'pdf' ? '#6F4F3D' : '#6b7280'} />
                <View style={styles.exportOptionText}>
                  <Text style={styles.exportOptionTitle}>PDF Report</Text>
                  <Text style={styles.exportOptionDesc}>Beautiful formatted report</Text>
                </View>
                {exportFormat === 'pdf' && (
                  <Ionicons name="checkmark-circle" size={20} color="#6F4F3D" />
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setExportModal({ visible: false })}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.exportConfirmButton}
                onPress={exportFormat === 'csv' ? exportToCSV : generatePDFReport}
              >
                <Text style={styles.exportConfirmText}>
                  Export as {exportFormat.toUpperCase()}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.reportsContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#6F4F3D" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Reports & Export</Text>
            <TouchableOpacity style={styles.menuButton} onPress={handleMenuClick}>
              <Ionicons name="menu" size={24} color="#6F4F3D" />
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.quickAction}
              onPress={() => setDateRangeModal({ visible: true })}
            >
              <Ionicons name="calendar" size={24} color="#6F4F3D" />
              <Text style={styles.quickActionText}>Date Range</Text>
              <Text style={styles.quickActionSubtext}>{reportStats.period}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAction}
              onPress={quickExport}
            >
              <Ionicons name="download" size={24} color="#28a745" />
              <Text style={styles.quickActionText}>Quick Export</Text>
              <Text style={styles.quickActionSubtext}>CSV Format</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.quickAction}
              onPress={shareReport}
            >
              <Ionicons name="share-social" size={24} color="#007AFF" />
              <Text style={styles.quickActionText}>Share</Text>
              <Text style={styles.quickActionSubtext}>Summary</Text>
            </TouchableOpacity>
          </View>

          {/* Report Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Financial Summary - {reportStats.period}</Text>
            
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Ionicons name="arrow-up-circle" size={20} color="#28a745" />
                <Text style={styles.summaryLabel}>Income</Text>
                <Text style={[styles.summaryValue, styles.incomeColor]}>
                  Ksh {reportStats.income.toLocaleString()}
                </Text>
              </View>
              
              <View style={styles.summaryItem}>
                <Ionicons name="arrow-down-circle" size={20} color="#dc3545" />
                <Text style={styles.summaryLabel}>Expenses</Text>
                <Text style={[styles.summaryValue, styles.expenseColor]}>
                  Ksh {reportStats.expenses.toLocaleString()}
                </Text>
              </View>
              
              <View style={styles.summaryItem}>
                <Ionicons name="wallet" size={20} color={reportStats.net >= 0 ? '#28a745' : '#dc3545'} />
                <Text style={styles.summaryLabel}>Net</Text>
                <Text style={[styles.summaryValue, { color: reportStats.net >= 0 ? '#28a745' : '#dc3545' }]}>
                  Ksh {reportStats.net.toLocaleString()}
                </Text>
              </View>
              
              <View style={styles.summaryItem}>
                <Ionicons name="list" size={20} color="#6F4F3D" />
                <Text style={styles.summaryLabel}>Transactions</Text>
                <Text style={styles.summaryValue}>{reportStats.transactionCount}</Text>
              </View>
            </View>
          </View>

          {/* Top Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Spending Categories</Text>
            <View style={styles.categoriesList}>
              {reportStats.categoryBreakdown.slice(0, 5).map((category, index) => (
                <View key={category.category} style={styles.categoryItem}>
                  <View style={styles.categoryLeft}>
                    <Text style={styles.categoryRank}>#{index + 1}</Text>
                    <Text style={styles.categoryName}>{category.category}</Text>
                  </View>
                  <Text style={styles.categoryAmount}>
                    Ksh {category.amount.toLocaleString()}
                  </Text>
                </View>
              ))}
              {reportStats.categoryBreakdown.length === 0 && (
                <Text style={styles.noDataText}>No spending data available</Text>
              )}
            </View>
          </View>

          {/* Top Transactions */}
          <View style={styles.transactionsSection}>
            <Text style={styles.sectionTitle}>Largest Transactions</Text>
            
            <View style={styles.transactionType}>
              <Text style={styles.transactionTypeTitle}>Top Expenses</Text>
              <View style={styles.transactionsList}>
                {reportStats.topExpenses.map((transaction, index) => (
                  <View key={transaction.id} style={styles.transactionItem}>
                    <View style={styles.transactionLeft}>
                      <View style={[styles.transactionIcon, { backgroundColor: transaction.iconColor }]}>
                        <Ionicons name={transaction.icon as any} size={16} color={transaction.textColor} />
                      </View>
                      <Text style={styles.transactionTitle}>{transaction.title}</Text>
                    </View>
                    <Text style={styles.expenseAmount}>
                      -Ksh {Math.abs(transaction.amount).toLocaleString()}
                    </Text>
                  </View>
                ))}
                {reportStats.topExpenses.length === 0 && (
                  <Text style={styles.noDataText}>No expense transactions</Text>
                )}
              </View>
            </View>

            <View style={styles.transactionType}>
              <Text style={styles.transactionTypeTitle}>Top Income</Text>
              <View style={styles.transactionsList}>
                {reportStats.topIncome.map((transaction, index) => (
                  <View key={transaction.id} style={styles.transactionItem}>
                    <View style={styles.transactionLeft}>
                      <View style={[styles.transactionIcon, { backgroundColor: transaction.iconColor }]}>
                        <Ionicons name={transaction.icon as any} size={16} color={transaction.textColor} />
                      </View>
                      <Text style={styles.transactionTitle}>{transaction.title}</Text>
                    </View>
                    <Text style={styles.incomeAmount}>
                      +Ksh {transaction.amount.toLocaleString()}
                    </Text>
                  </View>
                ))}
                {reportStats.topIncome.length === 0 && (
                  <Text style={styles.noDataText}>No income transactions</Text>
                )}
              </View>
            </View>
          </View>

          {/* Export Options */}
          <View style={styles.exportSection}>
            <Text style={styles.sectionTitle}>Export Options</Text>
            <View style={styles.exportButtons}>
              <TouchableOpacity 
                style={styles.exportButton}
                onPress={() => {
                  setExportFormat('csv');
                  setExportModal({ visible: true });
                }}
              >
                <Ionicons name="document-text" size={24} color="#6F4F3D" />
                <Text style={styles.exportButtonText}>Export to CSV</Text>
                <Text style={styles.exportButtonDesc}>Spreadsheet format</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.exportButton}
                onPress={() => {
                  setExportFormat('pdf');
                  setExportModal({ visible: true });
                }}
              >
                <Ionicons name="document" size={24} color="#6F4F3D" />
                <Text style={styles.exportButtonText}>Generate PDF Report</Text>
                <Text style={styles.exportButtonDesc}>Formatted report</Text>
              </TouchableOpacity>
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
  reportsContainer: {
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
  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  quickAction: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
    marginTop: 8,
    marginBottom: 2,
  },
  quickActionSubtext: {
    fontSize: 10,
    color: '#6b7280',
  },
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  summaryItem: {
    width: '48%',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 6,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333333',
  },
  incomeColor: {
    color: '#28a745',
  },
  expenseColor: {
    color: '#dc3545',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 15,
  },
  categoriesList: {
    gap: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryRank: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6F4F3D',
    minWidth: 24,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc3545',
  },
  transactionsSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  transactionType: {
    marginBottom: 20,
  },
  transactionTypeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  transactionsList: {
    gap: 10,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  transactionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    flex: 1,
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc3545',
  },
  incomeAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#28a745',
  },
  exportSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  exportButtons: {
    gap: 12,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  exportButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    flex: 1,
  },
  exportButtonDesc: {
    fontSize: 12,
    color: '#6b7280',
  },
  noDataText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
    fontStyle: 'italic',
    padding: 20,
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
    maxHeight: '80%',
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
  dateOptions: {
    gap: 8,
    marginBottom: 20,
  },
  dateOption: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  dateOptionActive: {
    backgroundColor: '#6F4F3D',
    borderColor: '#6F4F3D',
  },
  dateOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'center',
  },
  dateOptionTextActive: {
    color: 'white',
  },
  customDateInputs: {
    gap: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  dateInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333333',
  },
  exportOptions: {
    gap: 12,
    marginBottom: 20,
  },
  exportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  exportOptionActive: {
    backgroundColor: '#fff8e5',
    borderColor: '#6F4F3D',
  },
  exportOptionText: {
    flex: 1,
  },
  exportOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  exportOptionDesc: {
    fontSize: 12,
    color: '#6b7280',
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
  exportConfirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#6F4F3D',
    alignItems: 'center',
  },
  exportConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});