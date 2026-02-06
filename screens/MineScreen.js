import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  StyleSheet,
  Alert,
  Modal,
  Animated,
  Platform,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useTask } from '../contexts/TaskContext';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'react-native-linear-gradient';
import { scheduleNotification } from '../utils/notifications';
import BannerAdComponent from '../services/BannerAdComponent';
import AdManager from '../services/AdManager';

const { width: screenWidth } = Dimensions.get('window');

// Get status bar height
const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return Dimensions.get('window').height >= 812 ? 44 : 20;
  }
  return StatusBar.currentHeight || 0;
};

const defaultCategories = ['Work', 'Personal', 'Wishlist'];

function uniqueArray(arr) {
  return Array.from(new Set(['All', ...arr]));
}

const MineScreen = () => {
  const { tasks, categories, addCategory, updateTask, deleteTask } = useTask();
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newCategory, setNewCategory] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDueDate, setEditDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [celebrationAnim] = useState(new Animated.Value(0));
  const [showCelebration, setShowCelebration] = useState(false);

  // Initialize Ad Manager when component mounts
  useEffect(() => {
    const initializeAds = async () => {
      try {
        await AdManager.initialize();
        console.log('Ad Manager initialized in MineScreen');
      } catch (error) {
        console.error('Failed to initialize Ad Manager:', error);
      }
    };

    initializeAds();
  }, []);

  const allCategories = uniqueArray([...defaultCategories, ...(categories || [])]);

  // Separate completed and pending tasks
  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);

  const getFilteredTasks = (taskList) => {
    if (selectedCategory === 'All') {
      return taskList;
    }
    return taskList.filter((task) => task.category === selectedCategory);
  };

  const filteredPendingTasks = getFilteredTasks(pendingTasks);
  const filteredCompletedTasks = getFilteredTasks(completedTasks);

  const handleAddCategory = () => {
    if (newCategory && !allCategories.includes(newCategory.trim())) {
      addCategory(newCategory.trim());
      setSelectedCategory(newCategory.trim());
      setNewCategory('');
    }
  };

  const handleToggleComplete = async (task) => {
    const updatedTask = {
      ...task,
      completed: !task.completed,
    };

    if (!task.completed) {
      // Task is being completed
      setShowCelebration(true);

      // Show animation with delay and slower fade
      Animated.sequence([
        Animated.timing(celebrationAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.delay(1000), // Keep the celebration visible for 1 second
        Animated.timing(celebrationAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowCelebration(false);
      });

      // Trigger interstitial ad logic
      try {
        await AdManager.onTaskCompleted();
        console.log('Task completion tracked for ads');
      } catch (error) {
        console.error('Failed to track task completion for ads:', error);
      }
    }

    updateTask(updatedTask);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditCategory(task.category || 'Personal');
    setEditDueDate(task.dueDate ? new Date(task.dueDate) : new Date());
    setEditModalVisible(true);
  };

  const handleSaveEdit = () => {
    if (editTitle.trim() && editingTask) {
      const updatedDueDate = editDueDate.toISOString();
      const updatedTask = {
        ...editingTask,
        title: editTitle.trim(),
        category: editCategory,
        dueDate: updatedDueDate,
      };

      updateTask(updatedTask);

      const dueDate = new Date(updatedDueDate);
      const reminderTime = new Date(dueDate.getTime() - 10 * 60 * 1000); // 10-minute reminder
      scheduleNotification(
        `Upcoming Task: ${updatedTask.title}`,
        `Due at ${dueDate.toLocaleTimeString()}`,
        reminderTime
      );

      setEditModalVisible(false);
      setEditingTask(null);
      setEditTitle('');
      setEditCategory('');
      setEditDueDate(new Date());
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const currentDate = editDueDate;
      const newDate = new Date(selectedDate);
      newDate.setHours(currentDate.getHours());
      newDate.setMinutes(currentDate.getMinutes());
      setEditDueDate(newDate);
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const newDate = new Date(editDueDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setEditDueDate(newDate);
    }
  };

  const handleDeleteTask = (taskId) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteTask(taskId) },
      ]
    );
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Work': '#667eea',
      'Personal': '#764ba2',
      'Wishlist': '#4facfe',
      'No Category': '#43e97b'
    };
    return colors[category] || '#43e97b';
  };

  // Debug function to test interstitial ad (remove in production)
  const testInterstitialAd = async () => {
    try {
      await AdManager.forceShowInterstitial();
    } catch (error) {
      console.error('Failed to show test interstitial:', error);
    }
  };

  const renderTaskItem = ({ item }) => (
    <View style={[styles.taskItem, item.completed && styles.completedTask]}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => handleToggleComplete(item)}
      >
        <LinearGradient
          colors={item.completed ? ['#667eea', '#764ba2'] : ['#e6f0fa', '#e6f0fa']}
          style={[styles.checkbox, item.completed && styles.checkedBox]}
        >
          {item.completed && (
            <Icon name="check" size={16} color="#fff" />
          )}
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.taskContent}>
        <Text style={[styles.taskTitle, item.completed && styles.completedText]}>
          {item.title || 'Untitled Task'}
        </Text>
        <Text style={[styles.taskMeta, item.completed && styles.completedText]}>
          {item.dueDate
            ? new Date(item.dueDate).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'No due date'}
        </Text>
        {item.category && (
          <Text style={[styles.taskCategory, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
            {item.category}
          </Text>
        )}
      </View>

      <View style={styles.taskActions}>
        {/* Only show edit button for non-completed tasks */}
        {!item.completed && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleEditTask(item)}
          >
            <Icon name="edit" size={20} color="#667eea" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteTask(item.id)}
        >
          <Icon name="delete" size={20} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderItemWithSection = ({ item, index }) => {
    const allTasks = [...filteredPendingTasks, ...filteredCompletedTasks];
    const isCompleted = item.completed;
    const isFirstPending = !isCompleted && index === 0;
    const isFirstCompleted = isCompleted && index === filteredPendingTasks.length;

    return (
      <View>
        {isFirstPending && filteredPendingTasks.length > 0 && (
          <View style={styles.completedSectionHeader}>
            <View style={styles.divider} />
            <Text style={styles.completedSectionTitle}>
              Pending Tasks ({filteredPendingTasks.length})
            </Text>
            <View style={styles.divider} />
          </View>
        )}
        {isFirstCompleted && filteredCompletedTasks.length > 0 && (
          <View style={styles.completedSectionHeader}>
            <View style={styles.divider} />
            <Text style={styles.completedSectionTitle}>
              Completed Tasks ({filteredCompletedTasks.length})
            </Text>
            <View style={styles.divider} />
          </View>
        )}
        {renderTaskItem({ item })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" translucent={false} />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>My Tasks</Text>
            <Text style={styles.subtitle}>Manage Your Tasks</Text>
          </View>
          
          {/* Debug button for testing ads (remove in production) */}
          {__DEV__ && (
            <TouchableOpacity
              style={styles.debugButton}
              onPress={testInterstitialAd}
            >
              <Text style={styles.debugButtonText}>Test Ad</Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <View style={styles.tabsContainer}>
        <FlatList
          horizontal
          data={allCategories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.tab, selectedCategory === item && styles.tabSelected]}
              onPress={() => setSelectedCategory(item)}
            >
              <LinearGradient
                colors={selectedCategory === item ? ['#667eea', '#764ba2'] : ['#f8fafc', '#f8fafc']}
                style={styles.tabGradient}
              >
                <Text
                  style={
                    selectedCategory === item
                      ? styles.tabTextSelected
                      : styles.tabText
                  }
                >
                  {item}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        />
        <View style={styles.addCategoryContainer}>
          <TextInput
            placeholder="Add Category"
            value={newCategory}
            onChangeText={setNewCategory}
            style={styles.addCategoryInput}
            onSubmitEditing={handleAddCategory}
            placeholderTextColor="#e6e6e6"
          />
          <TouchableOpacity style={styles.addCategoryButton} onPress={handleAddCategory}>
            <Icon name="add" size={20} color="#667eea" />
          </TouchableOpacity>
        </View>
      </View>

      {filteredPendingTasks.length === 0 && filteredCompletedTasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="inbox" size={48} color="#ddd" />
          <Text style={styles.emptyText}>No tasks in this category</Text>
          <Text style={styles.emptySubtext}>Add a new task to get started!</Text>
        </View>
      ) : (
        <FlatList
          data={[...filteredPendingTasks, ...filteredCompletedTasks]}
          keyExtractor={(item) => item.id}
          renderItem={renderItemWithSection}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Edit Task Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.modalHeader}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.modalTitle}>Edit Task</Text>
            </LinearGradient>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Task title"
              multiline
            />
            <Text style={styles.modalLabel}>Category</Text>
            <View style={styles.categorySelector}>
              {allCategories.filter(cat => cat !== 'All').map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryOption,
                    editCategory === cat && styles.selectedCategoryOption
                  ]}
                  onPress={() => setEditCategory(cat)}
                >
                  <LinearGradient
                    colors={editCategory === cat ? ['#667eea', '#764ba2'] : ['#f8fafc', '#f8fafc']}
                    style={styles.categoryOptionGradient}
                  >
                    <Text style={[
                      styles.categoryOptionText,
                      editCategory === cat && styles.selectedCategoryOptionText
                    ]}>
                      {cat}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Due Date</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Icon name="date-range" size={20} color="#667eea" />
              <Text style={styles.dateTimeText}>
                {editDueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            </TouchableOpacity>
            <Text style={styles.modalLabel}>Due Time</Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Icon name="access-time" size={20} color="#667eea" />
              <Text style={styles.dateTimeText}>
                {editDueDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={editDueDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
              />
            )}
            {showTimePicker && (
              <DateTimePicker
                value={editDueDate}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
              />
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveEdit}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
      >
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.fabGradient}
        >
          <Text style={styles.fabText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Celebration Animation */}
      {showCelebration && (
        <Animated.View
          style={[
            styles.celebrationContainer,
            {
              opacity: celebrationAnim,
              transform: [
                {
                  scale: celebrationAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1.2],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.celebrationGradient}
          >
            <Text style={styles.celebrationText}>🎉 Great job! 🎉</Text>
          </LinearGradient>
        </Animated.View>
      )}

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
    paddingBottom: 60, // Add space for banner ad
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
  greeting: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 5,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.7)',
  },
  debugButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 10,
  },
  debugButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  tabsContainer: {
    paddingHorizontal: 20,
    marginTop: 15,
    marginBottom: 20,
  },
  tab: {
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 20,
    overflow: 'hidden',
  },
  tabGradient: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  tabSelected: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  tabText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  tabTextSelected: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  addCategoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  addCategoryInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1a202c',
  },
  addCategoryButton: {
    padding: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 5,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 100,
  },
  taskItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  completedTask: {
    backgroundColor: '#f8fafc',
    opacity: 0.8,
  },
  checkboxContainer: {
    marginRight: 15,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#667eea',
  },
  checkedBox: {
    borderWidth: 0,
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
  taskMeta: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  taskCategory: {
    fontSize: 12,
    color: '#1a202c',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#94a3b8',
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    margin: -20,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    color: '#1a202c',
    borderWidth: 1,
    borderColor: '#e6f0fa',
    minHeight: 50,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 8,
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  categoryOption: {
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  categoryOptionGradient: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  selectedCategoryOption: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryOptionText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  selectedCategoryOptionText: {
    color: '#fff',
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e6f0fa',
  },
  dateTimeText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#1a202c',
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8fafc',
    marginRight: 8,
  },
  saveButton: {
    marginLeft: 8,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
  },
  cancelButtonText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#764ba2',
    fontSize: 16,
    fontWeight: '600',
  },
  completedSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    marginHorizontal: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e6f0fa',
  },
  completedSectionTitle: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 92, // Move up to be above the banner ad
    right: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  fabGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  celebrationContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -25 }],
    borderRadius: 16,
    overflow: 'hidden',
  },
  celebrationGradient: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrationText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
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

export default MineScreen;