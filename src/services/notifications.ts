import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import * as Device from 'expo-device';

export async function configureNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('fasting-channel', {
      name: 'Fasting Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: true },
      android: { allowAlert: true, allowVibration: true, allowSound: true },
    });
  }
}

export async function scheduleReminder(time: string, selectedDays: string[]) {
  // Cancel previous
  await Notifications.cancelAllScheduledNotificationsAsync();

  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();

  selectedDays.forEach(async (day) => {
    const dayMap: { [key: string]: number } = {
      'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6, 'Sun': 0,
    };
    const targetDay = dayMap[day];

    let fireDate = new Date(now);
    fireDate.setHours(hours, minutes, 0, 0);

    // Adjust to correct day of week
    let currentDay = fireDate.getDay();
    let diff = (targetDay - currentDay + 7) % 7;
    if (diff === 0 && fireDate < now) {
      diff = 7;
    }
    fireDate.setDate(fireDate.getDate() + diff);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to Fast!',
        body: 'Your fasting window starts now.',
      },
      trigger: {
        hour: hours,
        minute: minutes,
        repeats: true,
        dayOfWeek: targetDay || undefined, // Expo handles weekly repeats
      },
      channelId: 'fasting-channel',
    });
  });
}