import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Keyboard,
  Dimensions,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../services/supabaseClient';
import TaskRow from '../components/TaskRow';

const { width } = Dimensions.get('window');

const TaskListScreen = ({ navigation }) => {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching tasks:', error);
    } else {
      setTasks(data || []);
    }
    setIsLoading(false);
  };

  const handleAddTask = async () => {
    if (newTaskTitle.trim()) {
      setIsLoading(true);
      const { error } = await supabase
        .from('tasks')
        .insert([{ 
          title: newTaskTitle, 
          date: selectedDate, 
          assigned_to: 'Por definir',
          completed: false 
        }]);
      
      if (error) {
        console.error('Error adding task:', error);
      } else {
        setNewTaskTitle('');
        await fetchTasks();
        Keyboard.dismiss();
      }
      setIsLoading(false);
    }
  };

  const toggleTask = async (id, currentState) => {
    const { error } = await supabase
      .from('tasks')
      .update({ completed: !currentState })
      .eq('id', id);
    
    if (error) {
      console.error('Error toggling task:', error);
    } else {
      await fetchTasks();
    }
  };

  const deleteTask = async (id) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Error deleting task:', error);
    } else {
      await fetchTasks();
    }
  };

  const filteredTasks = tasks.filter(t => t.date === selectedDate);
  const completedTasks = filteredTasks.filter(t => t.completed);
  const progress = filteredTasks.length > 0 ? (completedTasks.length / filteredTasks.length) : 0;

  const renderItem = ({ item }) => (
    <TaskRow 
      task={item} 
      onPress={() => navigation.navigate('Detalles', { task: item })}
      onToggle={() => toggleTask(item.id, item.completed)}
      onDelete={() => deleteTask(item.id)}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        
        <View style={styles.calendarContainer}>
          <Calendar
            current={selectedDate}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={{
              [selectedDate]: { selected: true, selectedColor: '#6366F1', selectedTextColor: 'white' },
            }}
            theme={{
              calendarBackground: '#1E1E1E',
              textSectionTitleColor: '#A0A0A0',
              selectedDayBackgroundColor: '#6366F1',
              selectedDayTextColor: '#ffffff',
              todayTextColor: '#6366F1',
              dayTextColor: '#ffffff',
              textDisabledColor: '#444444',
              dotColor: '#6366F1',
              selectedDotColor: '#ffffff',
              arrowColor: '#6366F1',
              monthTextColor: '#ffffff',
              textDayFontWeight: '400',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '500',
            }}
            style={styles.calendar}
          />
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progreso Diario</Text>
            <Text style={styles.progressPercentage}>{Math.round(progress * 100)}%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
          </View>
        </View>

        <View style={styles.searchBarWrapper}>
          <View style={styles.searchBar}>
            <TextInput
              style={styles.input}
              placeholder="Nueva tarea..."
              placeholderTextColor="#555555"
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
            />
            <TouchableOpacity 
              style={styles.addButton} 
              onPress={handleAddTask}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Ionicons name="add" size={24} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.contentHeader}>
          <Text style={styles.contentTitle}>Tareas</Text>
          <View style={styles.dateBadge}>
            <Text style={styles.dateText}>{selectedDate}</Text>
          </View>
        </View>

        <FlatList
          data={filteredTasks}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listPadding}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={80} color="#333333" />
              <Text style={styles.emptyText}>No hay tareas programadas</Text>
            </View>
          }
          onRefresh={fetchTasks}
          refreshing={isLoading}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  calendarContainer: {
    marginTop: 10,
    backgroundColor: '#1E1E1E',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333333',
    marginBottom: 20,
  },
  calendar: {
    borderRadius: 20,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    color: '#A0A0A0',
    fontSize: 14,
    fontWeight: '600',
  },
  progressPercentage: {
    color: '#6366F1',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#1E1E1E',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333333',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 4,
  },
  searchBarWrapper: {
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E',
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 6,
    borderWidth: 1,
    borderColor: '#333333',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  addButton: {
    backgroundColor: '#6366F1',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  contentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dateBadge: {
    backgroundColor: '#1E1E1E',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
  },
  dateText: {
    color: '#A0A0A0',
    fontSize: 12,
    fontWeight: '600',
  },
  listPadding: {
    paddingBottom: 30,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyText: {
    color: '#555555',
    fontSize: 16,
    marginTop: 12,
    fontWeight: '500',
  },
});

export default TaskListScreen;
