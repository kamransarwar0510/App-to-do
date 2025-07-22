import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { showInstantNotification, scheduleNotification, scheduleAlarmNotification } from '../utils/notifications';

const TaskContext = createContext();

const taskReducer = (state, action) => {
  switch (action.type) {
    case 'SET_TASKS':
      return { ...state, tasks: action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task => task.id === action.payload.id ? action.payload : task),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
      };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'ADD_CATEGORY':
      if (state.categories.includes(action.payload)) return state;
      return { ...state, categories: [...state.categories, action.payload] };
    default:
      return state;
  }
};

export const TaskProvider = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: [],
    categories: ['Work', 'Personal', 'Wishlist'],
  });

  useEffect(() => {
    loadTasks();
    loadCategories();
  }, []);

  useEffect(() => {
    saveTasks();
  }, [state.tasks]);

  useEffect(() => {
    saveCategories();
  }, [state.categories]);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('tasks');
      if (savedTasks) dispatch({ type: 'SET_TASKS', payload: JSON.parse(savedTasks) });
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(state.tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const savedCategories = await AsyncStorage.getItem('categories');
      if (savedCategories) dispatch({ type: 'SET_CATEGORIES', payload: JSON.parse(savedCategories) });
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const saveCategories = async () => {
    try {
      await AsyncStorage.setItem('categories', JSON.stringify(state.categories));
    } catch (error) {
      console.error('Error saving categories:', error);
    }
  };

  const parseCustomReminder = (reminder) => {
    // Handle new format: custom2h30m
    const newFormatMatch = reminder.match(/^custom(\d+)h(\d+)m$/);
    if (newFormatMatch) {
      const hours = parseInt(newFormatMatch[1], 10) || 0;
      const minutes = parseInt(newFormatMatch[2], 10) || 0;
      return hours * 60 + minutes;
    }
    
    // Handle old format: custom150 (for backward compatibility)
    const oldFormatMatch = reminder.match(/^custom(\d+)$/);
    if (oldFormatMatch) {
      return parseInt(oldFormatMatch[1], 10) || 0;
    }
    
    return 0;
  };

  const addTask = (task) => {
    const dueDate = new Date(task.dueDate || new Date());
    let reminderTime = null;
    let alarmTime = null;

    const newTask = {
      id: Date.now().toString(),
      title: task.title,
      category: task.category || 'No Category',
      dueDate: dueDate.toISOString(),
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
      reminder: task.reminder || 'none',
    };

    dispatch({ type: 'ADD_TASK', payload: newTask });

    showInstantNotification('Task Created', `Task "${task.title}" added successfully.`);

    if (newTask.reminder.startsWith('custom')) {
      const customMinutes = parseCustomReminder(newTask.reminder);
      if (customMinutes > 0) {
        reminderTime = new Date(dueDate.getTime() - customMinutes * 60 * 1000);
        scheduleNotification(
          `Upcoming Task: ${task.title}`,
          `Due at ${dueDate.toLocaleTimeString()}`,
          reminderTime
        );
        if (customMinutes >= 30) {
          alarmTime = new Date(dueDate.getTime() - customMinutes * 60 * 1000);
          scheduleAlarmNotification(
            `🔔 Alarm: ${task.title}`,
            `This task is due soon!`,
            alarmTime
          );
        }
      }
    } else if (newTask.reminder !== 'none') {
      reminderTime = calculateReminderTime(dueDate, newTask.reminder);
      if (reminderTime) {
        scheduleNotification(
          `Upcoming Task: ${task.title}`,
          `Due at ${dueDate.toLocaleTimeString()}`,
          reminderTime
        );
        if (newTask.reminder === '30min') {
          alarmTime = calculateReminderTime(dueDate, '30min');
          scheduleAlarmNotification(
            `🔔 Alarm: ${task.title}`,
            `This task is due soon!`,
            alarmTime
          );
        }
      }
    }
  };

  const updateTaskReminder = (taskId, reminderType) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedTask = { ...task, reminder: reminderType };
    const dueDate = new Date(task.dueDate);

    dispatch({ type: 'UPDATE_TASK', payload: updatedTask });

    if (reminderType.startsWith('custom')) {
      const customMinutes = parseCustomReminder(reminderType);
      if (customMinutes > 0) {
        const reminderTime = new Date(dueDate.getTime() - customMinutes * 60 * 1000);
        scheduleNotification(
          `Reminder: ${task.title}`,
          `Due at ${dueDate.toLocaleTimeString()}`,
          reminderTime
        );
        if (customMinutes >= 30) {
          const alarmTime = new Date(dueDate.getTime() - customMinutes * 60 * 1000);
          scheduleAlarmNotification(
            `🔔 Alarm: ${task.title}`,
            `This task is due soon!`,
            alarmTime
          );
        }
      }
    } else if (reminderType !== 'none') {
      const reminderTime = calculateReminderTime(dueDate, reminderType);
      if (reminderTime) {
        scheduleNotification(
          `Reminder: ${task.title}`,
          `Due at ${dueDate.toLocaleTimeString()}`,
          reminderTime
        );
        if (reminderType === '30min') {
          const alarmTime = calculateReminderTime(dueDate, '30min');
          scheduleAlarmNotification(
            `🔔 Alarm: ${task.title}`,
            `This task is due soon!`,
            alarmTime
          );
        }
      }
    }
  };

  const addCategory = (category) => dispatch({ type: 'ADD_CATEGORY', payload: category });

  // Rename a category in both categories list and all tasks
  const renameCategory = (oldName, newName) => {
    // Update categories list
    const updatedCategories = state.categories.map(cat => cat === oldName ? newName : cat);
    dispatch({ type: 'SET_CATEGORIES', payload: updatedCategories });
    // Update all tasks with the old category
    const updatedTasks = state.tasks.map(task =>
      task.category === oldName ? { ...task, category: newName } : task
    );
    dispatch({ type: 'SET_TASKS', payload: updatedTasks });
  };

  // Delete a category and set affected tasks to 'No Category'
  const deleteCategory = (category) => {
    // Remove from categories list
    const updatedCategories = state.categories.filter(cat => cat !== category);
    dispatch({ type: 'SET_CATEGORIES', payload: updatedCategories });
    // Update all tasks with the deleted category
    const updatedTasks = state.tasks.map(task =>
      task.category === category ? { ...task, category: 'No Category' } : task
    );
    dispatch({ type: 'SET_TASKS', payload: updatedTasks });
  };
  const updateTask = (task) => dispatch({ type: 'UPDATE_TASK', payload: task });
  const deleteTask = (taskId) => dispatch({ type: 'DELETE_TASK', payload: taskId });
  const toggleTask = (taskId) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedTask = {
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : null,
    };
    dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
  };

  const getTasksByCategory = (category) => (category === 'All' ? state.tasks : state.tasks.filter(task => task.category === category));
  const getTaskStats = () => {
    const completed = state.tasks.filter(task => task.completed).length;
    const pending = state.tasks.filter(task => !task.completed).length;
    return { completed, pending, total: state.tasks.length };
  };
  const getTasksForNext7Days = () => {
    const today = new Date();
    const next7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return state.tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDueDate = new Date(task.dueDate);
      return !task.completed && taskDueDate >= today && taskDueDate <= next7Days;
    });
  };
  const getCategoryStats = () => {
    const categoryCount = {};
    state.tasks.forEach(task => {
      if (!task.completed) categoryCount[task.category] = (categoryCount[task.category] || 0) + 1;
    });
    return categoryCount;
  };

  const calculateReminderTime = (dueDate, reminder) => {
    const reminderTime = new Date(dueDate);
    
    if (reminder.startsWith('custom')) {
      const customMinutes = parseCustomReminder(reminder);
      if (customMinutes > 0) {
        reminderTime.setTime(dueDate.getTime() - customMinutes * 60 * 1000);
      } else {
        return null;
      }
    } else {
      switch (reminder) {
        case '5min': reminderTime.setMinutes(dueDate.getMinutes() - 5); break;
        case '15min': reminderTime.setMinutes(dueDate.getMinutes() - 15); break;
        case '30min': reminderTime.setMinutes(dueDate.getMinutes() - 30); break;
        case '1hour': reminderTime.setHours(dueDate.getHours() - 1); break;
        case '1day': reminderTime.setDate(dueDate.getDate() - 1); break;
        default: return null;
      }
    }
    return reminderTime;
  };

  const value = {
    tasks: state.tasks,
    categories: state.categories,
    addTask,
    addCategory,
    updateTask,
    deleteTask,
    toggleTask,
    updateTaskReminder,
    getTasksByCategory,
    getTaskStats,
    getTasksForNext7Days,
    getCategoryStats,
    renameCategory, // add this
    deleteCategory, // add this
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTask must be used within a TaskProvider');
  return context;
};