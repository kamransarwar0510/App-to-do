import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  StatusBar,
  Dimensions,
  ScrollView,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useTask } from '../contexts/TaskContext';
import { LinearGradient } from 'react-native-linear-gradient';
import BannerAdComponent from '../services/BannerAdComponent';


const { width: screenWidth } = Dimensions.get('window');

// Get status bar height
const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return Dimensions.get('window').height >= 812 ? 44 : 20;
  }
  return StatusBar.currentHeight || 0;
};

const categoryColors = {
  Work: '#9B59B6',    // Deep Purple
  Personal: '#3498DB', // Bright Blue    // Red
  Wishlist: '#F1C40F', // Yellow
  'No Category': '#7F8C8D', // Gray
};

const AddTaskScreen = () => {
  const navigation = useNavigation();
  const { addTask, categories, addCategory } = useTask();

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(new Date());
  const [category, setCategory] = useState('Work');
  const [reminder, setReminder] = useState('none');
  const [customReminderHours, setCustomReminderHours] = useState('0');
  const [customReminderMinutes, setCustomReminderMinutes] = useState('0');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showCustomReminderPicker, setShowCustomReminderPicker] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  const allCategories = [...new Set(['Work', 'Personal', 'Car', 'No Category', ...(categories || [])])];

  const validateReminder = () => {
    if (reminder === 'none') return true;
    
    const now = new Date();
    const reminderTime = new Date(dueDate);
    
    if (reminder === 'custom') {
      const hours = parseInt(customReminderHours) || 0;
      const minutes = parseInt(customReminderMinutes) || 0;
      reminderTime.setHours(reminderTime.getHours() - hours);
      reminderTime.setMinutes(reminderTime.getMinutes() - minutes);
    } else {
      // Handle preset reminders
      const reminderMap = {
        '5min': 5,
        '15min': 15,
        '30min': 30,
        '1hour': 60,
        '1day': 24 * 60,
      };
      const minutesBefore = reminderMap[reminder] || 0;
      reminderTime.setMinutes(reminderTime.getMinutes() - minutesBefore);
    }
    
    if (reminderTime <= now) {
      Alert.alert(
        'Invalid Reminder', 
        'Reminder time must be in the future. Please adjust your due date or reminder time.'
      );
      return false;
    }
    
    return true;
  };

  const handleAddTask = () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a task title.');
      return;
    }

    if (!validateReminder()) {
      return;
    }

    const task = {
      id: Date.now().toString(),
      title,
      dueDate,
      category,
      reminder: reminder === 'custom' 
        ? `custom${customReminderHours}h${customReminderMinutes}m` 
        : reminder,
    };

    addTask(task);
    navigation.goBack();
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !allCategories.includes(newCategory.trim())) {
      addCategory(newCategory.trim());
      setCategory(newCategory.trim());
      setNewCategory('');
      setShowCategoryModal(false);
    } else if (allCategories.includes(newCategory.trim())) {
      Alert.alert('Duplicate Category', 'This category already exists.');
    } else {
      Alert.alert('Invalid Category', 'Please enter a valid category name.');
    }
  };

  const handleDateChange = (event, selectedDate) => {
    if (event?.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }

    if (selectedDate) {
      const current = new Date(selectedDate);
      setDueDate(current);
      setShowDatePicker(false);
      setShowTimePicker(true);
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    if (event?.type === 'dismissed') {
      setShowTimePicker(false);
      return;
    }

    if (selectedTime) {
      const updated = new Date(dueDate);
      updated.setHours(selectedTime.getHours());
      updated.setMinutes(selectedTime.getMinutes());
      updated.setSeconds(0);
      setDueDate(updated);
      setShowTimePicker(false);
    }
  };

  const handleCustomReminderChange = (type, value) => {
    if (type === 'hours') {
      setCustomReminderHours(value);
    } else {
      setCustomReminderMinutes(value);
    }
  };

  const reminderOptions = [
    { label: 'No Reminder', value: 'none' },
    { label: '5 minutes before', value: '5min' },
    { label: '15 minutes before', value: '15min' },
    { label: '30 minutes before', value: '30min' },
    { label: '1 hour before', value: '1hour' },
    { label: '1 day before', value: '1day' },
    { label: 'Custom', value: 'custom' },
  ];

  const generateTimeOptions = (max) => {
    const options = [];
    for (let i = 0; i <= max; i++) {
      options.push({ label: i.toString(), value: i.toString() });
    }
    return options;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6b48ff" translucent={false} />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Add New Task</Text>
            <Text style={styles.subtitle}>Create a new task</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.label}>Task Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter task name"
          value={title}
          onChangeText={setTitle}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Due Date & Time</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Icon name="calendar-today" size={20} color="#6b48ff" />
          <Text style={styles.dateText}>
            {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {dueDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={dueDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={dueDate}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={handleTimeChange}
          />
        )}

        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          style={styles.categorySelector}
          onPress={() => setShowCategoryModal(true)}
        >
          <View style={styles.categoryDisplay}>
            <View 
              style={[
                styles.categoryColorDot, 
                { backgroundColor: categoryColors[category] || '#ccc' }
              ]} 
            />
            <Text style={styles.categoryDisplayText}>{category}</Text>
          </View>
          <Icon name="keyboard-arrow-down" size={24} color="#6b48ff" />
        </TouchableOpacity>

        <Text style={styles.label}>Reminder</Text>
        <View style={styles.reminderContainer}>
          {reminderOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.reminderItem,
                reminder === option.value && {
                  backgroundColor: '#e6f0fa',
                  borderColor: '#6b48ff',
                },
              ]}
              onPress={() => {
                setReminder(option.value);
                if (option.value === 'custom') {
                  setShowCustomReminderPicker(true);
                }
              }}
            >
              <Text
                style={[
                  styles.reminderText,
                  reminder === option.value && { color: '#6b48ff', fontWeight: '600' },
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {reminder === 'custom' && (
          <View style={styles.customReminderDisplay}>
            <Text style={styles.customReminderText}>
              Reminder: {customReminderHours}h {customReminderMinutes}m before due date
            </Text>
            <TouchableOpacity
              style={styles.editCustomButton}
              onPress={() => setShowCustomReminderPicker(true)}
            >
              <Text style={styles.editCustomText}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleAddTask}>
          <LinearGradient
            colors={['#6b48ff', '#a65cff']}
            style={styles.saveButtonGradient}
          >
            <Text style={styles.saveButtonText}>Save Task</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Category Modal */}
      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.categoryList}>
              {allCategories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryModalItem,
                    category === cat && styles.selectedCategoryItem,
                  ]}
                  onPress={() => {
                    setCategory(cat);
                    setShowCategoryModal(false);
                  }}
                >
                  <View style={styles.categoryModalContent}>
                    <View 
                      style={[
                        styles.categoryColorDot, 
                        { backgroundColor: categoryColors[cat] || '#ccc' }
                      ]} 
                    />
                    <Text style={styles.categoryModalText}>{cat}</Text>
                  </View>
                  {category === cat && (
                    <Icon name="check" size={20} color="#6b48ff" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.addCategorySection}>
              <TextInput
                style={styles.newCategoryInput}
                placeholder="Add new category"
                value={newCategory}
                onChangeText={setNewCategory}
                placeholderTextColor="#999"
              />
              <TouchableOpacity style={styles.addCategoryButton} onPress={handleAddCategory}>
                <Text style={styles.addCategoryText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Reminder Modal */}
      <Modal
        visible={showCustomReminderPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCustomReminderPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Custom Reminder</Text>
              <TouchableOpacity onPress={() => setShowCustomReminderPicker(false)}>
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.customReminderPicker}>
              <Text style={styles.pickerLabel}>Remind me:</Text>
              
              <View style={styles.timePickerRow}>
                <View style={styles.timePickerSection}>
                  <Text style={styles.timePickerTitle}>Hours</Text>
                  <ScrollView style={styles.timePicker} showsVerticalScrollIndicator={false}>
                    {generateTimeOptions(23).map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.timePickerItem,
                          customReminderHours === option.value && styles.selectedTimeItem,
                        ]}
                        onPress={() => handleCustomReminderChange('hours', option.value)}
                      >
                        <Text style={[
                          styles.timePickerText,
                          customReminderHours === option.value && styles.selectedTimeText,
                        ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.timePickerSection}>
                  <Text style={styles.timePickerTitle}>Minutes</Text>
                  <ScrollView style={styles.timePicker} showsVerticalScrollIndicator={false}>
                    {generateTimeOptions(59).map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.timePickerItem,
                          customReminderMinutes === option.value && styles.selectedTimeItem,
                        ]}
                        onPress={() => handleCustomReminderChange('minutes', option.value)}
                      >
                        <Text style={[
                          styles.timePickerText,
                          customReminderMinutes === option.value && styles.selectedTimeText,
                        ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              <Text style={styles.beforeText}>before due date</Text>
              
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={() => setShowCustomReminderPicker(false)}
              >
                <Text style={styles.confirmButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Banner Ad at bottom */}
            <View style={styles.fixedAdContainer}>
              <BannerAdComponent />
            </View>
    </View>
  );
};

export default AddTaskScreen;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    paddingBottom:30,
    backgroundColor: '#f8fafc'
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
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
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
  content: {
    flex: 1,
    padding: 20,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#1a202c',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
    color: '#1a202c',
    borderWidth: 1,
    borderColor: '#e6f0fa',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e6f0fa',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  dateText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#1a202c',
    fontWeight: '600',
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e6f0fa',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  categoryDisplayText: {
    fontSize: 14,
    color: '#1a202c',
    fontWeight: '600',
  },
  reminderContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  reminderItem: {
    borderWidth: 1,
    borderColor: '#e6f0fa',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    backgroundColor: '#f8fafc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  reminderText: {
    fontSize: 14,
    color: '#64748b',
  },
  customReminderDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#e6f0fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#6b48ff',
  },
  customReminderText: {
    fontSize: 14,
    color: '#6b48ff',
    fontWeight: '600',
  },
  editCustomButton: {
    backgroundColor: '#6b48ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editCustomText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: 20,
    marginBottom:40,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: screenWidth - 40,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  categoryList: {
    maxHeight: 300,
  },
  categoryModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#f8fafc',
  },
  selectedCategoryItem: {
    backgroundColor: '#e6f0fa',
    borderColor: '#6b48ff',
    borderWidth: 1,
  },
  categoryModalContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryModalText: {
    fontSize: 16,
    color: '#1a202c',
    marginLeft: 8,
  },
  addCategorySection: {
    flexDirection: 'row',
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e6f0fa',
    paddingTop: 20,
  },
  newCategoryInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    fontSize: 16,
    color: '#1a202c',
    borderWidth: 1,
    borderColor: '#e6f0fa',
  },
  addCategoryButton: {
    backgroundColor: '#6b48ff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCategoryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  customReminderPicker: {
    alignItems: 'center',
  },
  pickerLabel: {
    fontSize: 16,
    color: '#1a202c',
    marginBottom: 20,
  },
  timePickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  timePickerSection: {
    alignItems: 'center',
    flex: 1,
  },
  timePickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 10,
  },
  timePicker: {
    height: 120,
    width: 80,
    borderWidth: 1,
    borderColor: '#e6f0fa',
    borderRadius: 12,
    backgroundColor: '#f8fafc',
  },
  timePickerItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  selectedTimeItem: {
    backgroundColor: '#6b48ff',
  },
  timePickerText: {
    fontSize: 16,
    color: '#1a202c',
  },
  selectedTimeText: {
    color: '#fff',
    fontWeight: '600',
  },
  beforeText: {
    fontSize: 16,
    color: '#1a202c',
    marginBottom: 20,
  },
  confirmButton: {
    backgroundColor: '#6b48ff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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