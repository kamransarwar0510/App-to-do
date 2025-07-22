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

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Get status bar height
const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return screenHeight >= 812 ? 44 : 20;
  }
  return StatusBar.currentHeight || 0;
};

const TaskDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { task } = route.params || {};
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

  const getReminderText = (reminder) => {
    if (!reminder || reminder === 'none') return 'No reminder';
    const reminders = {
      '5min': '5 minutes before',
      '15min': '15 minutes before',
      '30min': '30 minutes before',
      '1hour': '1 hour before',
      '1day': '1 day before',
    };
    return reminders[reminder] || 'Custom reminder';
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
              <Text style={styles.headerTitle}>Task Details</Text>
              <Text style={styles.subtitle}>View task information</Text>
            </View>

          </View>
        </LinearGradient>

        {/* Task Details Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.taskDetailCard}>
            <View style={[styles.taskIndicator, { backgroundColor: getCategoryColor(task.category) }]} />
            <View style={styles.taskContent}>
              <Text style={styles.taskTitle}>{task.title || 'Untitled Task'}</Text>
              <Text style={styles.taskDate}>Due: {formatDate(task.dueDate)}</Text>
              <Text style={styles.taskCategory}>{task.category || 'No Category'}</Text>
              <Text style={styles.taskReminder}>Reminder: {getReminderText(task.reminder)}</Text>
            </View>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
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
  taskDetailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
  },
  taskIndicator: {
    width: 4,
    height: 60,
    borderRadius: 2,
    marginRight: 15,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 8,
  },
  taskDate: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  taskCategory: {
    fontSize: 12,
    color: '#94a3b8',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  taskReminder: {
    fontSize: 14,
    color: '#64748b',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default TaskDetailScreen;