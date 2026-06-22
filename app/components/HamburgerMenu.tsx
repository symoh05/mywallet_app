import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface HamburgerMenuProps {
  visible: boolean;
  onClose: () => void;
  currentScreen?: string;
}

export default function HamburgerMenu({ visible, onClose, currentScreen }: HamburgerMenuProps) {
  const router = useRouter();

  const navigateTo = (screen: string) => {
    onClose();
    router.push(screen);
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.menuOverlay}>
        <View style={styles.menuContent}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>MyWallet</Text>
            <TouchableOpacity style={styles.closeMenuButton} onPress={onClose}>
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
  onPress={() => navigateTo('/budget')}
>
  <Ionicons name="calendar" size={20} color="#6F4F3D" />
  <Text style={styles.menuItemText}>Budget</Text>
</TouchableOpacity>

            <TouchableOpacity 
  style={styles.menuItem}
  onPress={() => navigateTo('/reports')}
>
  <Ionicons name="document-text" size={20} color="#6F4F3D" />
  <Text style={styles.menuItemText}>Reports</Text>
</TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {/* Add settings page navigation */}}
            >
              <Ionicons name="settings" size={20} color="#9ca3af" />
              <Text style={[styles.menuItemText, { color: '#9ca3af' }]}>Settings</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {/* Add logout functionality */}}
            >
              <Ionicons name="log-out-outline" size={20} color="#dc3545" />
              <Text style={[styles.menuItemText, { color: '#dc3545' }]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
});