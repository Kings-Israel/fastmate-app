import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import DaySelector from '../components/DaySelector';
import { scheduleReminder, configureNotifications } from '../services/notifications';
import moment from 'moment';
import { useAuth } from '../contexts/AuthContext';
import LoginScreen from './LoginScreen';
import { storeReminder } from '../services/api';

const HomeScreen: React.FC = () => {
    const { isAuthenticated, user } = useAuth();
    const [time, setTime] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [selectedDays, setSelectedDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);

    useEffect(() => {
        configureNotifications();
    }, []);

    const onTimeChange = (event: any, selectedTime?: Date) => {
        setShowPicker(Platform.OS === 'ios');
        if (selectedTime) {
            setTime(selectedTime);
        }
    };

    const toggleDay = (day: string) => {
        setSelectedDays(prev =>
        prev.includes(day)
            ? prev.filter(d => d !== day)
            : [...prev, day]
        );
    };

    const saveReminder = async () => {
        if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please log in to save reminders');
            return;
        }

        if (selectedDays.length === 0) {
            Alert.alert('Error', 'Please select at least one day');
            return;
        }

        const timeStr = moment(time).format('HH:mm');
        await scheduleReminder(timeStr, selectedDays);

        const reminder = {
            time: timeStr,
            days: selectedDays,
            userId: user.id,
        };

        const result = await storeReminder(reminder);

        Alert.alert(
            'Reminder Set!',
            `You'll be reminded at ${moment(time).format('h:mm A')} on selected days.`
        );
    };
    
    if (!isAuthenticated) {
        return <LoginScreen />;  // Or navigate to login
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Fasting Reminder</Text>

            <TouchableOpacity style={styles.timeCard} onPress={() => setShowPicker(true)}>
                <Text style={styles.timeLabel}>Reminder Time</Text>
                <Text style={styles.timeValue}>{moment(time).format('h:mm A')}</Text>
            </TouchableOpacity>

            {showPicker && (
                <DateTimePicker
                mode="time"
                value={time}
                onChange={onTimeChange}
                display="default"
                />
            )}

            <Text style={styles.sectionTitle}>Select Days</Text>
            <DaySelector selectedDays={selectedDays} onToggle={toggleDay} />

            <TouchableOpacity style={styles.button} onPress={saveReminder}>
                <Text style={styles.buttonText}>Set Reminder</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f9f9f9',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 30,
    },
    timeCard: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 12,
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    timeLabel: {
        fontSize: 16,
        color: '#666',
    },
    timeValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 40,
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default HomeScreen;