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
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {/* Header with Gradient */}
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Task Details</Text>
              <Text style={styles.subtitle}>View task information</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Task Details Section */}
        <View style={styles.sectionContainer}>
          <View style={styles.taskDetailCard}>
            <View style={[styles.taskIndicator, { backgroundColor: getCategoryColor(task?.category) }]} />
            <View style={styles.taskContent}>
              <Text style={styles.taskTitle}>{task?.title || 'Untitled Task'}</Text>
              <Text style={styles.taskDate}>Due: {formatDate(task?.dueDate)}</Text>
              <Text style={styles.taskCategory}>{task?.category || 'No Category'}</Text>
              <Text style={styles.taskReminder}>Reminder: {getReminderText(task?.reminder)}</Text>
            </View>
          </View>
        </View>

        {/* Additional Task Info Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Task Information</Text>
          
          <View style={styles.infoRow}>
            <Icon name="schedule" size={20} color="#667eea" />
            <Text style={styles.infoLabel}>Created</Text>
            <Text style={styles.infoValue}>
              {task?.createdAt ? formatDate(task.createdAt) : 'Unknown'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name="flag" size={20} color="#667eea" />
            <Text style={styles.infoLabel}>Priority</Text>
            <Text style={styles.infoValue}>
              {task?.priority || 'Normal'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name={task?.completed ? 'check-circle' : 'radio-button-unchecked'} 
                  size={20} 
                  color={task?.completed ? '#4ade80' : '#94a3b8'} />
            <Text style={styles.infoLabel}>Status</Text>
            <Text style={[styles.infoValue, { 
              color: task?.completed ? '#4ade80' : '#f59e0b',
              fontWeight: '600'
            }]}>
              {task?.completed ? 'Completed' : 'Pending'}
            </Text>
          </View>
        </View>

        {/* Description Section (if exists) */}
        {task?.description && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>{task.description}</Text>
          </View>
        )}

        {/* Bottom Spacing to account for banner ad */}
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
    backgroundColor: '#f8fafc',
    paddingBottom: 60, // Space for banner ad
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20, // Extra padding at bottom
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
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
  },
  backButton: {
    marginRight: 15,
    marginTop: 5,
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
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
  sectionContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 15,
  },
  taskDetailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 12,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#1a202c',
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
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

export default TaskDetailScreen;