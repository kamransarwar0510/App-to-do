import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MainTabNavigator from './MainTabNavigator';
import AddTaskScreen from '../screens/AddTaskScreen';
import PendingTasksScreen from '../screens/PendingTasksScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import CategoriesScreen from '../screens/CategoriesScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SplashScreen" component={require('../screens/SplashScreen').default} />
      <Stack.Screen name="MainTabNavigator" component={MainTabNavigator} />
      <Stack.Screen name="AddTask" component={AddTaskScreen} options={{ headerShown: false, title: 'Add Task' }} />
      <Stack.Screen name="PendingTasks" component={PendingTasksScreen} />
        <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
        <Stack.Screen name="Categories" component={CategoriesScreen} />
    </Stack.Navigator>
  );
} 