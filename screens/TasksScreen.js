
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTask } from '../contexts/TaskContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { LinearGradient } from 'react-native-linear-gradient';
import BannerAdComponent from '../services/BannerAdComponent';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Get status bar height
const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return screenHeight >= 812 ? 44 : 20; // iPhone X and newer vs older iPhones
  }
  return StatusBar.currentHeight || 0;
};

const TasksScreen = () => {
  const navigation = useNavigation();
  const { getTaskStats, getTasksForNext7Days, getCategoryStats, tasks } = useTask();
  const [weekOffset, setWeekOffset] = useState(0);

  const getCurrentWeekRange = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    const dayIndex = startOfWeek.getDay();

    startOfWeek.setDate(today.getDate() - dayIndex + weekOffset * 7);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const format = (date) => `${date.getMonth() + 1}/${date.getDate()}`;
    return `${format(startOfWeek)} - ${format(endOfWeek)}`;
  };

  const generateChartData = () => {
  const today = new Date();
  const dayIndex = today.getDay();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - dayIndex + weekOffset * 7);
  
  // Set to start of day for accurate comparison
  weekStart.setHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const counts = new Array(7).fill(0);

  if (tasks && Array.isArray(tasks)) {
    for (const task of tasks) {
      if (task.completed && task.createdAt) {
        const taskDate = new Date(task.createdAt);
        
        // Check if the task creation date falls within the selected week
        if (taskDate >= weekStart && taskDate <= weekEnd) {
          const taskDay = taskDate.getDay();
          counts[taskDay]++;
        }
      }
    }
  }

  return {
    labels: days,
    datasets: [{
      data: counts.length > 0 ? counts : [0, 0, 0, 0, 0, 0, 0],
      color: (opacity = 1) => `rgba(138, 43, 226, ${opacity})`,
      strokeWidth: 3,
    }],
  };
};

  const stats = getTaskStats() || { total: 0, completed: 0, pending: 0 };
  const next7DaysTasks = getTasksForNext7Days() || [];
  const categoryStats = getCategoryStats() || {};
  const chartData = generateChartData();

  const formatDate = (dateValue) => {
    if (!dateValue) return 'No date';
    const date = new Date(dateValue);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getCategoryColor = (category) => ({
    'Work': '#667eea',
    'Personal': '#764ba2',
    'Car': '#f093fb',
    'Wishlist': '#4facfe',
    'No Category': '#43e97b',
  }[category] || '#43e97b');

  const completionPercentage = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

  const handlePendingPress = () => {
    navigation.navigate('PendingTasks', { pendingTasks: tasks.filter(task => !task.completed) });
  };

  const handleTaskPress = (task) => {
    navigation.navigate('TaskDetail', { task });
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" translucent={false} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
    
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Tasks Overview</Text>
              <Text style={styles.subtitle}>Track your productivity</Text>
            </View>
            <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
              <LinearGradient
                colors={['#fff', '#e6e6e6']}
                style={styles.profileGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Icon name="person" size={24} color="#667eea" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={[styles.statCard, styles.primaryCard]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIcon}>
                <Icon name="check-circle" size={28} color="#fff" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumberWhite} numberOfLines={1} adjustsFontSizeToFit={true} minimumFontScale={0.5}>
                  {stats.completed}
                </Text>
                <Text style={styles.statLabelWhite} numberOfLines={1} adjustsFontSizeToFit={true} >
                  Completed
                </Text>
              </View>
            </LinearGradient>

            <TouchableOpacity style={styles.statCard} onPress={handlePendingPress}>
              <View style={[styles.statIcon, { backgroundColor: '#ff6b6b20' }]}>
                <Icon name="schedule" size={28} color="#ff6b6b" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumber}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#4ecdc420' }]}>
                <Icon name="today" size={28} color="#4ecdc4" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumber}>{next7DaysTasks.length}</Text>
                <Text style={styles.statLabel}>This Week</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.statCard} onPress={() => navigation.navigate('Categories')} activeOpacity={0.8}>
              <View style={[styles.statIcon, { backgroundColor: '#45b7d120' }]}>
                <Icon name="category" size={28} color="#45b7d1" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumber}>{Object.keys(categoryStats).length}</Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

       
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Weekly Progress</Text>
              <Text style={styles.chartSubtitle}>Daily task completion</Text>
            </View>
            <View style={styles.dateRange}>
              <TouchableOpacity
                style={styles.navButton}
                onPress={() => setWeekOffset(weekOffset - 1)}
              >
                <Icon name="chevron-left" size={20} color="#667eea" />
              </TouchableOpacity>
              <Text style={styles.dateText}>{getCurrentWeekRange()}</Text>
              <TouchableOpacity
                style={styles.navButton}
                onPress={() => setWeekOffset(weekOffset + 1)}
              >
                <Icon name="chevron-right" size={20} color="#667eea" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.chartWrapper}>
            {stats.total === 0 ? (
              <View style={styles.noDataContainer}>
                <Icon name="analytics" size={48} color="#ddd" />
                <Text style={styles.noDataText}>No data available</Text>
                <Text style={styles.noDataSubtext}>Complete some tasks to see your progress</Text>
              </View>
            ) : (
              <LineChart
                data={chartData}
                width={screenWidth - 60}
                height={220}
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#ffffff',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(138, 43, 226, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  style: { borderRadius: 16 },
                  propsForDots: {
                    r: '6',
                    strokeWidth: '3',
                    stroke: '#8a2be2',
                    fill: '#8a2be2',
                  },
                  propsForBackgroundLines: {
                    strokeDasharray: '',
                    stroke: '#f0f0f0',
                    strokeWidth: 1,
                  },
                }}
                bezier
                style={styles.chart}
              />
            )}
          </View>
        </View>

        
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Upcoming Tasks</Text>
              <Text style={styles.sectionSubtitle}>Next 7 days</Text>
            </View>
          </View>

          {next7DaysTasks.length === 0 ? (
            <View style={styles.emptySection}>
              <Icon name="event-available" size={48} color="#ddd" />
              <Text style={styles.emptyText}>No upcoming tasks</Text>
              <Text style={styles.emptySubtext}>You're all caught up!</Text>
            </View>
          ) : (
            next7DaysTasks.slice(0, 5).map((task, index) => (
              <TouchableOpacity
                key={task.id || index}
                style={styles.taskItem}
                onPress={() => handleTaskPress(task)}
              >
                <View style={[styles.taskIndicator, { backgroundColor: getCategoryColor(task.category) }]} />
                <View style={styles.taskContent}>
                  <Text style={styles.taskTitle}>{task.title || 'Untitled Task'}</Text>
                  <Text style={styles.taskDate}>{formatDate(task.dueDate)}</Text>
                  <Text style={styles.taskCategory}>{task.category || 'No Category'}</Text>
                </View>
                <View style={styles.taskPriority}>
                  <Icon name="flag" size={16} color="#ffa726" />
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

      
        <View style={styles.sectionContainer}>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')} activeOpacity={0.7}>
            <View style={styles.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="category" size={24} color="#667eea" style={{ marginRight: 8 }} />
                <View>
                  <Text style={styles.sectionTitle}>Categories</Text>
                  <Text style={styles.sectionSubtitle}>Task distribution</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.categoryGrid}>
            {Object.keys(categoryStats).length === 0 ? (
              <View style={styles.emptySection}>
                <Icon name="category" size={48} color="#ddd" />
                <Text style={styles.emptyText}>No categories yet</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={{ flex: 1 }}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Categories')}
              >
                <View style={styles.categoryCard}>
                  <View style={[styles.categoryIcon, { backgroundColor: getCategoryColor(Object.keys(categoryStats)[0]) + '20' }]}> 
                    <Icon name="folder" size={24} color={getCategoryColor(Object.keys(categoryStats)[0])} />
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{Object.keys(categoryStats)[0]}</Text>
                    <Text style={styles.categoryCount}>{categoryStats[Object.keys(categoryStats)[0]]} tasks</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>

        
        <View style={styles.bottomSpacing} />
        
      </ScrollView>
      {/* Banner Ad at bottom */}
      <View style={styles.fixedAdContainer}>
        <BannerAdComponent />
      </View>
      </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  afeContainer: { 
    flex: 1, 
    backgroundColor: '#f8fafc'
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerGradient: {
    paddingTop: getStatusBarHeight() + 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    minHeight: 180,
    paddingTop: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    minHeight: 160,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  profileButton: {
    marginTop: 10,
  },
  profileGradient: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginTop: 15,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 15,
    marginHorizontal: 5,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryCard: {
    shadowColor: '#667eea',
    shadowOpacity: 0.3,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  statContent: {
  flex: 1,
  justifyContent: 'center',
  minWidth: 70,
},

  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  statNumberWhite: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'left',
    flexShrink: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  statLabelWhite: {
  fontSize: 12,
  color: 'rgba(255,255,255,0.8)',
  marginTop: 2,
  flexWrap: 'wrap',
  flexShrink: 1,
  textAlign: 'left',
  minWidth: 50,
},
  statPercentage: {
    alignItems: "center",
    justifyContent: 'center',
    paddingLeft: 0,
  },
  percentageText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
    textAlign: 'right',
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  dateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    padding: 8,
  },
  navButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  dateText: {
    marginHorizontal: 12,
    fontSize: 14,
    color: '#1a202c',
    fontWeight: '600',
  },
  chartWrapper: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 10,
    fontWeight: '600',
  },
  noDataSubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 5,
    textAlign: 'center',
  },
  sectionContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  taskIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 15,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 4,
  },
  taskDate: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2,
  },
  taskCategory: {
    fontSize: 12,
    color: '#94a3b8',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  taskPriority: {
    padding: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: -10,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 15,
    marginRight: 10,
    marginBottom: 10,
    minWidth: '45%',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a202c',
  },
  categoryCount: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  emptySection: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 10,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 5,
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 20,
  },
  fixedAdContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 5,
    borderTopWidth: 1,
    borderColor: '#e6e6e6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default TasksScreen;