import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: screenWidth } = Dimensions.get('window');
const PIE_SIZE = 200;

interface PieChartData {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

interface PieChartProps {
  data: PieChartData[];
  title: string;
}

export default function PieChart({ data, title }: PieChartProps) {
  const [showDetails, setShowDetails] = useState(false);

  // Filter out zero values and sort by amount
  const filteredData = data
    .filter(item => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  if (filteredData.length === 0) {
    return (
      <View style={styles.pieChartContainer}>
        <Text style={styles.noDataText}>No data available for chart</Text>
      </View>
    );
  }

  // Calculate cumulative percentages for pie segments
  let cumulativePercentage = 0;
  const segments = filteredData.map(item => {
    const segment = {
      ...item,
      startAngle: cumulativePercentage * 3.6, // Convert percentage to degrees (360° = 100%)
      endAngle: (cumulativePercentage + item.percentage) * 3.6,
    };
    cumulativePercentage += item.percentage;
    return segment;
  });

  // Function to create pie segment style
  const getPieSegmentStyle = (startAngle: number, endAngle: number, color: string) => {
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    
    const x1 = 50 + 50 * Math.cos(startRad);
    const y1 = 50 + 50 * Math.sin(startRad);
    const x2 = 50 + 50 * Math.cos(endRad);
    const y2 = 50 + 50 * Math.sin(endRad);

    // Determine if the arc is large (more than 180 degrees)
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

    const pathData = [
      `M 50 50`,
      `L ${x1} ${y1}`,
      `A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');

    return {
      backgroundColor: color,
      clipPath: `path("${pathData}")`,
    };
  };

  return (
    <View style={styles.pieChartContainer}>
      <View style={styles.pieChartHeader}>
        <Text style={styles.pieChartTitle}>{title}</Text>
        <TouchableOpacity 
          style={styles.detailsButton}
          onPress={() => setShowDetails(true)}
        >
          <Ionicons name="information-circle" size={20} color="#6F4F3D" />
          <Text style={styles.detailsButtonText}>Pie Details</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pieChartContent}>
        {/* Pie Chart Visualization */}
        <View style={styles.pieChartWrapper}>
          <View style={styles.pieChart}>
            {segments.map((segment, index) => (
              <View
                key={segment.category}
                style={[
                  styles.pieSegment,
                  {
                    backgroundColor: segment.color,
                    transform: [
                      { rotate: `${segment.startAngle}deg` },
                    ],
                  },
                ]}
              />
            ))}
            <View style={styles.pieCenter}>
              <Text style={styles.pieCenterText}>Total</Text>
              <Text style={styles.pieCenterAmount}>
                Ksh {filteredData.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {filteredData.map((item, index) => (
            <View key={item.category} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <View style={styles.legendTextContainer}>
                <Text style={styles.legendCategory} numberOfLines={1}>
                  {item.category}
                </Text>
                <Text style={styles.legendAmount}>
                  Ksh {item.amount.toLocaleString()}
                </Text>
              </View>
              <Text style={styles.legendPercentage}>
                {Math.round(item.percentage)}%
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Pie Details Modal */}
      <Modal
        visible={showDetails}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDetails(false)}
      >
        <View style={styles.detailsOverlay}>
          <View style={styles.detailsContent}>
            <View style={styles.detailsHeader}>
              <Text style={styles.detailsTitle}>Category Breakdown Details</Text>
              <TouchableOpacity 
                style={styles.closeDetailsButton}
                onPress={() => setShowDetails(false)}
              >
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.detailsList}>
              {filteredData.map((item, index) => (
                <View key={item.category} style={styles.detailItem}>
                  <View style={styles.detailItemLeft}>
                    <View style={[styles.detailColor, { backgroundColor: item.color }]} />
                    <View>
                      <Text style={styles.detailCategory}>{item.category}</Text>
                      <Text style={styles.detailSubtext}>
                        {Math.round(item.percentage)}% of total
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.detailAmount}>
                    Ksh {item.amount.toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.detailsSummary}>
              <Text style={styles.detailsSummaryText}>
                Total: Ksh {filteredData.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowDetails(false)}
            >
              <Text style={styles.closeButtonText}>Close Details</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  pieChartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  pieChartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pieChartTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333333',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff8e5',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#6F4F3D',
  },
  detailsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6F4F3D',
  },
  pieChartContent: {
    gap: 20,
  },
  pieChartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieChart: {
    width: PIE_SIZE,
    height: PIE_SIZE,
    borderRadius: PIE_SIZE / 2,
    position: 'relative',
    overflow: 'hidden',
  },
  pieSegment: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: PIE_SIZE / 2,
    transformOrigin: 'center center',
  },
  pieCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: PIE_SIZE * 0.6,
    height: PIE_SIZE * 0.6,
    borderRadius: (PIE_SIZE * 0.6) / 2,
    backgroundColor: 'white',
    transform: [{ translateX: -PIE_SIZE * 0.3 }, { translateY: -PIE_SIZE * 0.3 }],
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  pieCenterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 2,
  },
  pieCenterAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6F4F3D',
  },
  legend: {
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendTextContainer: {
    flex: 1,
  },
  legendCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  legendAmount: {
    fontSize: 12,
    color: '#6b7280',
  },
  legendPercentage: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6F4F3D',
    minWidth: 40,
    textAlign: 'right',
  },
  noDataText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 16,
    fontStyle: 'italic',
    padding: 40,
  },
  // Details Modal Styles
  detailsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  detailsContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6F4F3D',
    flex: 1,
  },
  closeDetailsButton: {
    padding: 4,
  },
  detailsList: {
    gap: 16,
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  detailItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  detailColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  detailCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  detailSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  detailAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6F4F3D',
  },
  detailsSummary: {
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginBottom: 15,
  },
  detailsSummaryText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333333',
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: '#6F4F3D',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});