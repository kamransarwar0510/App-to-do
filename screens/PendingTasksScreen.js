import React from 'react';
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
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTask } from '../contexts/TaskContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { LinearGradient } from 'react-native-linear-gradient';
import BannerAdComponent from '../services/BannerAdComponent';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Get status bar height
const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return screenHeight >= 812 ? 44 : 20;
  }
  return StatusBar.currentHeight || 0;
};

const PendingTasksScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { pendingTasks } = route.params || { pendingTasks: [] };
  const { tasks } = useTask(); // Ensure tasks are available if needed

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

  // Define getCategoryColor locally
  const getCategoryColor = (category) => ({
    'Work': '#667eea',
    'Personal': '#764ba2',
    'Car': '#f093fb',
    'Wishlist': '#4facfe',
    'No Category': '#43e97b',
  }[category] || '#43e97b');

  const handleTaskPress = (task) => {
    navigation.navigate('TaskDetail', { task });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" translucent={false} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Pending Tasks</Text>
              <Text style={styles.subtitle}>Tasks awaiting action</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Tasks Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Pending Tasks List</Text>
              <Text style={styles.sectionSubtitle}>Total: {pendingTasks.length}</Text>
            </View>
          </View>

          {pendingTasks.length === 0 ? (
            <View style={styles.emptySection}>
              <Icon name="event-available" size={48} color="#ddd" />
              <Text style={styles.emptyText}>No pending tasks</Text>
              <Text style={styles.emptySubtext}>You're all caught up!</Text>
            </View>
          ) : (
            pendingTasks.map((task, index) => (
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

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
      {/* Banner Ad at bottom */}
            <View style={styles.fixedAdContainer}>
              <BannerAdComponent />
            </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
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

export default PendingTasksScreen;