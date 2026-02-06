import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, FlatList } from 'react-native';
import { useTask } from '../contexts/TaskContext';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'react-native-linear-gradient';
import BannerAdComponent from '../services/BannerAdComponent';


const CategoriesScreen = () => {
  const { getCategoryStats, renameCategory, deleteCategory } = useTask();
  const [editingCategory, setEditingCategory] = useState(null);
  const [newName, setNewName] = useState('');
  const categoryStats = getCategoryStats() || {};
  const categories = Object.keys(categoryStats);
  const navigation = useNavigation();

  const handleEdit = (category) => {
    setEditingCategory(category);
    setNewName(category);
  };

  const handleRename = (oldName) => {
    if (!newName.trim()) {
      Alert.alert('Name required', 'Category name cannot be empty.');
      return;
    }
    renameCategory(oldName, newName.trim());
    setEditingCategory(null);
    setNewName('');
  };

  const handleDelete = (category) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete the category "${category}"? This will remove the category from all tasks, but tasks will not be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(category) },
      ]
    );
  };

  const renderItem = ({ item: category }) => (
    <View style={styles.categoryCard}>
      <View style={styles.categoryLeft}>
        <View style={styles.categoryIconWrapper}>
          <Icon name="folder" size={24} color="#667eea" />
        </View>
        {editingCategory === category ? (
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            onSubmitEditing={() => handleRename(category)}
            autoFocus
          />
        ) : (
          <Text style={styles.categoryName}>{category}</Text>
        )}
      </View>
      <Text style={styles.count}>{categoryStats[category]} tasks</Text>
      <View style={styles.actions}>
        {editingCategory === category ? (
          <TouchableOpacity onPress={() => handleRename(category)}>
            <Icon name="check" size={22} color="#43e97b" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => handleEdit(category)}>
            <Icon name="edit" size={22} color="#667eea" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => handleDelete(category)} style={{ marginLeft: 10 }}>
          <Icon name="delete" size={22} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Categories</Text>
          <View style={{ width: 32 }} />
        </View>
      </LinearGradient>
      <View style={styles.contentContainer}>
        <Text style={styles.sectionTitle}>Manage your categories</Text>
        <FlatList
          data={categories}
          keyExtractor={(item) => item}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.empty}>No categories found.</Text>}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      </View>
      {/* Banner Ad at bottom */}
            <View style={styles.fixedAdContainer}>
              <BannerAdComponent />
            </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: '#f8fafc' },
  headerGradient: {
    paddingTop: 30,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    minHeight: 120,
    justifyContent: 'flex-end',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 0,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 16,
    fontWeight: '600',
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e6e6fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryName: { fontSize: 16, color: '#1a202c', fontWeight: '600', flexShrink: 1 },
  count: { color: '#64748b', fontSize: 14, marginRight: 10 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  input: {
    fontSize: 16,
    borderBottomWidth: 1,
    borderColor: '#667eea',
    color: '#1a202c',
    paddingVertical: 2,
    flex: 1,
  },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 40 },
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

export default CategoriesScreen; 