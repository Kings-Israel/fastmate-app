import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface DaySelectorProps {
  selectedDays: string[];
  onToggle: (day: string) => void;
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DaySelector: React.FC<DaySelectorProps> = ({ selectedDays, onToggle }) => {
  return (
    <View style={styles.container}>
      {days.map((day) => (
        <TouchableOpacity
          key={day}
          style={[
            styles.day,
            selectedDays.includes(day) && styles.selected,
          ]}
          onPress={() => onToggle(day)}
        >
          <Text style={[
            styles.dayText,
            selectedDays.includes(day) && styles.selectedText,
          ]}>
            {day}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  day: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dayText: {
    fontSize: 16,
    color: '#333',
  },
  selectedText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default DaySelector;