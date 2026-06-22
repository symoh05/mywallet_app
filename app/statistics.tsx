import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from './context/AppContext';
import PieChart from './components/PieChart';
import HamburgerMenu from './components/HamburgerMenu';

export default function StatisticsScreen() {
  const router = useRouter();
  const { transactions } = useApp();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [refreshing, setRefreshing] = useState(false);
  const [menuModal, setMenuModal] = useState({ visible: false });

  // Pull to refresh function
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleMenuClick = () => {
    setMenuModal({ visible: true });
  };

  const closeMenu = () => {
    setMenuModal({ visible: false });
  };

  // Calculate real data from transactions
  const calculateStats = () => {
    // Filter transactions by time range (simplified - using all transactions for now)
    const filteredTransactions = transactions;

    // Calculate totals
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const net = income - expenses;

    // Category breakdown with real colors
    const categories = filteredTransactions.reduce((acc, transaction) => {
      if (transaction.type === 'expense') {
        const amount = Math.abs(transaction.amount);
        acc[transaction.category] = (acc[transaction.category] || 0) + amount;
      }
      return acc;
    }, {} as Record<string, number>);

    const totalExpenses = Object.values(categories).reduce((sum, amount) => sum + amount, 0);
    
    const categoryColors: Record<string, string> = {
      'Food & Drinks': '#f59e0b',
      'Transportation': '#ef4444',
      'Shopping': '#8b5cf6',
      'Entertainment': '#ec4899',
      'Bills': '#06b6d4',
      'Health': '#10b981',
      'Income': '#22c55e',
      'Other': '#6b7280'
    };

    const categoryBreakdown = Object.entries(categories).map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      color: categoryColors[category] || '#6b7280'
    })).sort((a, b) => b.amount - a.amount);

    return {
      income,
      expenses,
      net,
      categoryBreakdown
    };
  };

  const { income, expenses, net, categoryBreakdown } = calculateStats();

  return (
    <View style={styles.container}>
      {/* Hamburger Menu */}
      <HamburgerMenu
        visible={menuModal.visible}
        onClose={closeMenu}
        currentScreen="statistics"
      />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6F4F3D']}
            tintColor="#6F4F3D"
          />
        }
      >
        <View style={styles.statisticsContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#6F4F3D" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Statistics</Text>
            <TouchableOpacity style={styles.menuButton} onPress={handleMenuClick}>
              <Ionicons name="menu" size={24} color="#6F4F3D" />
            </TouchableOpacity>
          </View>

          {/* Time Range Selector */}
          <View style={styles.timeRangeSelector}>
            <TouchableOpacity 
              style={[styles.timeButton, timeRange === 'week' && styles.timeButtonActive]}
              onPress={() => setTimeRange('week')}
            >
              <Text style={[styles.timeButtonText, timeRange === 'week' && styles.timeButtonTextActive]}>
                Week
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.timeButton, timeRange === 'month' && styles.timeButtonActive]}
              onPress={() => setTimeRange('month')}
            >
              <Text style={[styles.timeButtonText, timeRange === 'month' && styles.timeButtonTextActive]}>
                Month
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.timeButton, timeRange === 'year' && styles.timeButtonActive]}
              onPress={() => setTimeRange('year')}
            >
              <Text style={[styles.timeButtonText, timeRange === 'year' && styles.timeButtonTextActive]}>
                Year
              </Text>
            </TouchableOpacity>
          </View>

          {/* Summary Cards */}
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <Ionicons name="arrow-up-circle" size={24} color="#28a745" />
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={[styles.summaryAmount, styles.incomeColor]}>
                Ksh {income.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Ionicons name="arrow-down-circle" size={24} color="#dc3545" />
              <Text style={styles.summaryLabel}>Expenses</Text>
              <Text style={[styles.summaryAmount, styles.expenseColor]}>
                Ksh {expenses.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Ionicons name="wallet" size={24} color={net >= 0 ? '#28a745' : '#dc3545'} />
              <Text style={styles.summaryLabel}>Net</Text>
              <Text style={[styles.summaryAmount, { color: net >= 0 ? '#28a745' : '#dc3545' }]}>
                Ksh {net.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Category Breakdown Pie Chart */}
          <PieChart
            data={categoryBreakdown}
            title="Spending by Category"
          />

          {/* Recent Activity */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <View style={styles.activityList}>
              {transactions.slice(0, 5).map((transaction, index) => (
                <View key={transaction.id} style={styles.activityItem}>
                  <View style={[styles.activityIcon, { backgroundColor: transaction.iconColor }]}>
                    <Ionicons name={transaction.icon as any} size={16} color={transaction.textColor} />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle}>{transaction.title}</Text>
                    <Text style={styles.activityCategory}>{transaction.category}</Text>
                  </View>
                  <Text style={[
                    styles.activityAmount,
                    transaction.type === 'income' ? styles.incomeColor : styles.expenseColor
                  ]}>
                    {transaction.type === 'income' ? '+' : '-'}Ksh {Math.abs(transaction.amount).toLocaleString()}
                  </Text>
                </View>
              ))}
              {transactions.length === 0 && (
                <Text style={styles.noDataText}>No transactions yet</Text>
              )}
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
  statisticsContainer: {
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
  timeRangeSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  timeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeButtonActive: {
    backgroundColor: '#6F4F3D',
  },
  timeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  timeButtonTextActive: {
    color: 'white',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: '700',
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
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 15,
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  activityCategory: {
    fontSize: 12,
    color: '#6b7280',
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  noDataText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
    fontStyle: 'italic',
  },
});