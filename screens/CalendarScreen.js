import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StatusBar,
  Platform,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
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

const CalendarScreen = ({ navigation }) => {
  const { tasks, updateTaskReminder } = useTask();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [reminderModal, setReminderModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const months = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) days.push(null);
    for (let day = 1; day <= daysInMonth; day++) days.push(new Date(year, month, day));
    return days;
  };

  const getTasksForDate = (date) => {
    if (!date) return [];
    const selectedDateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      const taskDateString = `${taskDate.getFullYear()}-${String(taskDate.getMonth() + 1).padStart(2, '0')}-${String(taskDate.getDate()).padStart(2, '0')}`;
      return taskDateString === selectedDateString;
    });
  };

  const hasTasksOnDate = (date) => getTasksForDate(date).length > 0;
  const isToday = (date) => date?.toDateString() === new Date().toDateString();
  const isSelected = (date) => date?.toDateString() === selectedDate?.toDateString();

  const navigateMonth = (direction) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
    setSelectedDate(new Date(newMonth.getFullYear(), newMonth.getMonth(), 1));
  };

  const handleReminderPress = (task) => {
    setSelectedTask(task);
    setReminderModal(true);
  };

  const setReminder = (reminderType) => {
    if (selectedTask) {
      updateTaskReminder(selectedTask.id, reminderType);
      setReminderModal(false);
      setSelectedTask(null);
      Alert.alert('Reminder Updated', `Reminder set for ${reminderType === 'none' ? 'no reminder' : reminderType}`, [{ text: 'OK' }]);
    }
  };

  const getReminderIcon = (task) => (task.reminder && task.reminder !== 'none' ? 'notifications-active' : 'notifications-none');
  const getReminderColor = (task) => (task.reminder && task.reminder !== 'none' ? '#667eea' : '#94a3b8');

  const getCategoryColor = (category) => ({
    'Work': '#667eea',
    'Personal': '#764ba2',
    'Car': '#f093fb',
    'Wishlist': '#4facfe',
    'No Category': '#43e97b',
  }[category] || '#43e97b');

  const renderReminderModal = () => {
    const reminderOptions = [
      { label: 'No Reminder', value: 'none', icon: 'notifications-off' },
      { label: '5 minutes before', value: '5min', icon: 'schedule' },
      { label: '15 minutes before', value: '15min', icon: 'schedule' },
      { label: '30 minutes before', value: '30min', icon: 'schedule' },
      { label: '1 hour before', value: '1hour', icon: 'schedule' },
      { label: '1 day before', value: '1day', icon: 'today' },
    ];

    return (
      <Modal
        visible={reminderModal}
        transparent
        animationType="fade"
        onRequestClose={() => setReminderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set Reminder</Text>
              <TouchableOpacity onPress={() => setReminderModal(false)} style={styles.closeButton}>
                <Icon name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>When would you like to be reminded about "{selectedTask?.title}"?</Text>
            <ScrollView style={styles.reminderOptions}>
              {reminderOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.reminderOption,
                    selectedTask?.reminder === option.value && styles.selectedOption,
                  ]}
                  onPress={() => setReminder(option.value)}
                >
                  <View style={styles.optionIcon}>
                    <Icon name={option.icon} size={20} color={selectedTask?.reminder === option.value ? '#667eea' : '#94a3b8'} />
                  </View>
                  <Text style={[
                    styles.optionText,
                    selectedTask?.reminder === option.value && styles.selectedOptionText,
                  ]}>
                    {option.label}
                  </Text>
                  {selectedTask?.reminder === option.value && <Icon name="check" size={20} color="#667eea" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const renderDay = (date, index) => {
    if (!date) return <View key={index} style={styles.emptyDay} />;

    const isCurrentDay = isToday(date);
    const isSelectedDay = isSelected(date);
    const hasTasks = hasTasksOnDate(date);

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.dayCell,
          isCurrentDay && styles.todayCell,
          isSelectedDay && styles.selectedDay,
        ]}
        onPress={() => setSelectedDate(date)}
      >
        <Text style={[
          styles.dayText,
          isCurrentDay && styles.todayText,
          isSelectedDay && styles.selectedDayText,
        ]}>
          {date.getDate()}
        </Text>
        {hasTasks && <View style={styles.taskDot} />}
      </TouchableOpacity>
    );
  };

  const renderTaskItem = ({ item }) => (
    <TouchableOpacity style={styles.taskItem} activeOpacity={0.7} onPress={() => navigation.navigate('TaskDetail', { task: item })}>
      <View style={[styles.taskIndicator, { backgroundColor: getCategoryColor(item.category) }]} />
      <View style={styles.taskContent}>
        <Text style={styles.taskTitle}>{item.title}</Text>
        <Text style={styles.taskTime}>
          {new Date(item.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
        <Text style={styles.taskCategory}>{item.category || 'No Category'}</Text>
        {item.reminder && item.reminder !== 'none' && (
          <Text style={styles.reminderText}>
            Reminder: {item.reminder === '5min' ? '5 minutes before' :
                      item.reminder === '15min' ? '15 minutes before' :
                      item.reminder === '30min' ? '30 minutes before' :
                      item.reminder === '1hour' ? '1 hour before' :
                      item.reminder === '1day' ? '1 day before' : item.reminder}
          </Text>
        )}
      </View>
      <TouchableOpacity style={styles.taskActionButton} onPress={() => handleReminderPress(item)}>
        <Icon name={getReminderIcon(item)} size={20} color={getReminderColor(item)} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const selectedDateTasks = getTasksForDate(selectedDate);
  const days = getDaysInMonth(currentMonth);
  const totalTasks = selectedDateTasks.length;
  const completedTasks = selectedDateTasks.filter(task => task.completed).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" translucent={false} />
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Calendar</Text>
            <Text style={styles.subtitle}>Manage your schedule</Text>
          </View>
          <TouchableOpacity style={styles.todayButton} onPress={() => setSelectedDate(new Date())}>
            <Text style={styles.todayButtonText}>Today</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        <View style={styles.monthNavigation}>
          <TouchableOpacity style={styles.navButton} onPress={() => navigateMonth(-1)}>
            <Icon name="chevron-left" size={24} color="#667eea" />
          </TouchableOpacity>
          <Text style={styles.monthYear}>
            {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </Text>
          <TouchableOpacity style={styles.navButton} onPress={() => navigateMonth(1)}>
            <Icon name="chevron-right" size={24} color="#667eea" />
          </TouchableOpacity>
        </View>

        <View style={styles.calendarContainer}>
          <View style={styles.daysOfWeekContainer}>
            {daysOfWeek.map(day => (
              <Text key={day} style={styles.dayOfWeekText}>{day}</Text>
            ))}
          </View>
          <View style={styles.calendarGrid}>
            {days.map((date, index) => renderDay(date, index))}
          </View>
        </View>

        <View style={styles.selectedDateContainer}>
          <View style={styles.selectedDateHeader}>
            <View>
              <Text style={styles.selectedDateTitle}>
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </Text>
              <Text style={styles.selectedDateSubtitle}>
                {totalTasks} tasks • {completedTasks} completed
              </Text>
            </View>
            <View style={styles.taskStats}>
              <View style={[styles.statDot, { backgroundColor: '#43e97b' }]} />
              <Text style={styles.statText}>{completedTasks}</Text>
              <View style={[styles.statDot, { backgroundColor: '#ff6b6b' }]} />
              <Text style={styles.statText}>{totalTasks - completedTasks}</Text>
            </View>
          </View>
        </View>

        <View style={styles.tasksContainer}>
          {selectedDateTasks.length === 0 ? (
            <View style={styles.noTasksContainer}>
              <Icon name="event-available" size={48} color="#ddd" />
              <Text style={styles.noTasksText}>No tasks for this date</Text>
              <Text style={styles.noTasksSubtext}>Your schedule is clear!</Text>
            </View>
          ) : (
            <FlatList
              data={selectedDateTasks}
              renderItem={renderTaskItem}
              keyExtractor={item => item.id}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
        <View style={styles.bottomSpacing} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Icon name="add" size={24} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
       {/* Banner Ad at bottom */}
      <View style={styles.fixedAdContainer}>
        <BannerAdComponent />
      </View>

      {renderReminderModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  headerGradient: {
    paddingTop: getStatusBarHeight() + 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    minHeight: 160,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20 },
  headerContent: { flex: 1 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  todayButton: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginTop: 10 },
  todayButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  scrollView: { flex: 1 },
  monthNavigation: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 20 },
  navButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3,
  },
  monthYear: { fontSize: 20, fontWeight: 'bold', color: '#1a202c' },
  calendarContainer: {
    backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 20, borderRadius: 20, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  daysOfWeekContainer: { flexDirection: 'row', marginBottom: 15 },
  dayOfWeekText: { flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#64748b' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: (screenWidth - 80) / 7, height: 50, justifyContent: 'center', alignItems: 'center', position: 'relative',
    borderRadius: 12, marginVertical: 2,
  },
  emptyDay: { width: (screenWidth - 80) / 7, height: 50 },
  todayCell: { backgroundColor: '#ffa726' },
  selectedDay: { backgroundColor: '#667eea' },
  dayText: { fontSize: 16, color: '#1a202c', fontWeight: '500' },
  todayText: { color: '#fff', fontWeight: 'bold' },
  selectedDayText: { color: '#fff', fontWeight: 'bold' },
  taskDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#667eea', position: 'absolute', bottom: 8 },
  selectedDateContainer: {
    backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 20, borderRadius: 20, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  selectedDateHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectedDateTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a202c' },
  selectedDateSubtitle: { fontSize: 14, color: '#64748b', marginTop: 2 },
  taskStats: { flexDirection: 'row', alignItems: 'center' },
  statDot: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  statText: { fontSize: 14, color: '#64748b', fontWeight: '600', marginRight: 10 },
  tasksContainer: {
    backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 20, borderRadius: 20, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  noTasksContainer: { paddingVertical: 40, alignItems: 'center' },
  noTasksText: { fontSize: 16, color: '#64748b', marginTop: 10, fontWeight: '600' },
  noTasksSubtext: { fontSize: 14, color: '#94a3b8', marginTop: 5, textAlign: 'center' },
  taskItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  taskIndicator: { width: 4, height: 45, borderRadius: 2, marginRight: 15 },
  taskContent: { flex: 1 },
  taskTitle: { fontSize: 16, fontWeight: '600', color: '#1a202c', marginBottom: 4 },
  taskTime: { fontSize: 14, color: '#64748b', marginBottom: 4 },
  taskCategory: { fontSize: 12, color: '#94a3b8', backgroundColor: '#f8fafc', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-start' },
  taskActionButton: { padding: 8, borderRadius: 20, backgroundColor: '#f8fafc' },
  reminderText: { fontSize: 11, color: '#667eea', marginTop: 2, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: screenWidth - 40, maxHeight: screenHeight * 0.7 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a202c' },
  closeButton: { padding: 5 },
  modalSubtitle: { fontSize: 14, color: '#64748b', marginBottom: 20, lineHeight: 20 },
  reminderOptions: { maxHeight: 300 },
  reminderOption: { flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, marginBottom: 8, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' },
  selectedOption: { backgroundColor: '#667eea10', borderColor: '#667eea' },
  optionIcon: { marginRight: 12 },
  optionText: { flex: 1, fontSize: 16, color: '#1a202c' },
  selectedOptionText: { color: '#667eea', fontWeight: '600' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, shadowColor: '#667eea', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  fabGradient: { width: '100%', height: '100%', borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  bottomSpacing: { height: 80 },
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

export default CalendarScreen;