import notifee, { AndroidImportance, TriggerType } from '@notifee/react-native';

// Show an instant notification (on task creation)
export const showInstantNotification = async (title, body) => {
  const channelId = await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: AndroidImportance.DEFAULT,
  });

  await notifee.displayNotification({
    title,
    body,
    android: { channelId, pressAction: { id: 'default' } },
  });
};

// Schedule a standard notification (e.g., before due)
export const scheduleNotification = async (title, body, date) => {
  if (!date || isNaN(date.getTime())) return;

  const channelId = await notifee.createChannel({
    id: 'reminder',
    name: 'Reminder Channel',
    importance: AndroidImportance.HIGH,
  });

  const trigger = { type: TriggerType.TIMESTAMP, timestamp: date.getTime() };
  await notifee.createTriggerNotification(
    { title, body, android: { channelId, pressAction: { id: 'default' } } },
    trigger
  ).catch(err => console.error('Notification scheduling error:', err));
};

// Schedule an alarm-style loud notification
export const scheduleAlarmNotification = async (title, body, date) => {
  if (!date || isNaN(date.getTime())) return;

  const channelId = await notifee.createChannel({
    id: 'alarm',
    name: 'Alarm Channel',
    importance: AndroidImportance.HIGH,
    sound: 'alarm', // Ensure 'alarm.mp3' is in android/app/src/main/res/raw/
    vibration: true,
  });

  const trigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: date.getTime(),
    alarmManager: true,
  };

  await notifee.createTriggerNotification(
    {
      title,
      body,
      android: {
        channelId,
        sound: 'alarm',
        importance: AndroidImportance.HIGH,
        vibrationPattern: [500, 1000, 500, 1000],
        pressAction: { id: 'default' },
      },
    },
    trigger
  ).catch(err => console.error('Alarm scheduling error:', err));
};

// Schedule two daily reminders: 8:30 AM and 2:30 PM
export const scheduleDailyReminders = async () => {
  const reminders = [
    {
      hour: 8,
      minute: 30,
      title: 'Start Your Day Strong',
      body: 'Plan your priorities for today. Add your important tasks to stay organized and productive!',
      id: 'morning-reminder',
    },
    {
      hour: 14,
      minute: 30,
      title: 'Reflect & Prepare for Tomorrow',
      body: 'Review your accomplishments and add any tasks for tomorrow. Set yourself up for success!',
      id: 'evening-reminder',
    },
  ];

  for (const reminder of reminders) {
    // Calculate the next trigger time
    const now = new Date();
    const triggerDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      reminder.hour,
      reminder.minute,
      0,
      0
    );
    // If the time has already passed today, schedule for tomorrow
    if (triggerDate <= now) {
      triggerDate.setDate(triggerDate.getDate() + 1);
    }

    const channelId = await notifee.createChannel({
      id: 'reminder',
      name: 'Reminder Channel',
      importance: AndroidImportance.HIGH,
    });

    await notifee.createTriggerNotification(
      {
        id: reminder.id,
        title: reminder.title,
        body: reminder.body,
        android: { channelId, pressAction: { id: 'default' } },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: triggerDate.getTime(),
        repeatFrequency: 2, // DAILY
      }
    ).catch(err => console.error('Daily reminder scheduling error:', err));
  }
};

// Cancel all scheduled notifications (placeholder for integration)
export const cancelAllNotifications = async () => {
  try {
    await notifee.cancelAllNotifications();
  } catch (err) {
    console.error('Error canceling notifications:', err);
  }
};