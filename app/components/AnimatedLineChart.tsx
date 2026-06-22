import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: screenWidth } = Dimensions.get('window');
const CHART_WIDTH = screenWidth - 60;
const CHART_HEIGHT = 200;

interface LineChartProps {
  data: number[];
  color: string;
  label: string;
  icon: string;
}

export default function AnimatedLineChart({ data, color, label, icon }: LineChartProps) {
  const animatedValues = useRef(data.map(() => new Animated.Value(0))).current;
  const lineAnimations = useRef(data.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Animate chart on mount
    Animated.stagger(
      100,
      animatedValues.map((value, index) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      )
    ).start();

    // Animate lines
    Animated.stagger(
      50,
      lineAnimations.map((value) =>
        Animated.timing(value, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        })
      )
    ).start();
  }, [data]);

  const maxValue = Math.max(...data, 1);
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1 || 1)) * CHART_WIDTH;
    const y = CHART_HEIGHT - (value / maxValue) * CHART_HEIGHT;
    return { x, y, value };
  });

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartHeader}>
        <View style={styles.chartTitle}>
          <Ionicons name={icon as any} size={20} color={color} />
          <Text style={styles.chartLabel}>{label}</Text>
        </View>
        <Text style={[styles.chartValue, { color }]}>
          Ksh {data[data.length - 1]?.toLocaleString() || '0'}
        </Text>
      </View>
      
      <View style={styles.chart}>
        {/* Grid lines */}
        <View style={styles.grid}>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
            <View
              key={index}
              style={[
                styles.gridLine,
                { top: ratio * CHART_HEIGHT }
              ]}
            />
          ))}
        </View>

        {/* Animated line and points */}
        <View style={styles.lineContainer}>
          {/* Connecting lines */}
          {points.slice(0, -1).map((point, index) => {
            const nextPoint = points[index + 1];
            const distance = Math.sqrt(
              Math.pow(nextPoint.x - point.x, 2) + Math.pow(nextPoint.y - point.y, 2)
            );
            
            return (
              <Animated.View
                key={`line-${index}`}
                style={[
                  styles.lineSegment,
                  {
                    left: point.x,
                    top: point.y,
                    width: distance,
                    backgroundColor: color,
                    transform: [
                      { 
                        rotate: Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) + 'rad' 
                      },
                      {
                        scaleX: lineAnimations[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 1],
                        }),
                      },
                    ],
                  },
                ]}
              />
            );
          })}

          {/* Data points */}
          {points.map((point, index) => (
            <Animated.View
              key={`point-${index}`}
              style={[
                styles.dataPoint,
                {
                  left: point.x - 6,
                  top: point.y - 6,
                  backgroundColor: color,
                  transform: [
                    {
                      scale: animatedValues[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.dataPointInner} />
            </Animated.View>
          ))}
        </View>

        {/* X-axis labels */}
        <View style={styles.xAxis}>
          {data.map((_, index) => (
            <Text key={index} style={styles.xAxisLabel}>
              Day {index + 1}
            </Text>
          ))}
        </View>

        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
            <Text key={index} style={styles.yAxisLabel}>
              {Math.round(maxValue * ratio).toLocaleString()}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  chartValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  chart: {
    height: CHART_HEIGHT + 40,
    position: 'relative',
  },
  grid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: CHART_HEIGHT,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#f3f4f6',
  },
  lineContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: CHART_HEIGHT,
    width: CHART_WIDTH,
  },
  lineSegment: {
    position: 'absolute',
    height: 3,
    borderRadius: 1.5,
    transformOrigin: 'left center',
  },
  dataPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  dataPointInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'currentColor',
  },
  xAxis: {
    position: 'absolute',
    bottom: -25,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  xAxisLabel: {
    fontSize: 10,
    color: '#6b7280',
    transform: [{ rotate: '-45deg' }],
  },
  yAxis: {
    position: 'absolute',
    left: -35,
    top: 0,
    bottom: 0,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  yAxisLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
});