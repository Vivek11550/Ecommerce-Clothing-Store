import React from "react";
import { View, Text, FlatList, Image, StyleSheet } from "react-native";
import { Stack } from "expo-router";
import { useNotification } from "@/context/NotificationContext";
import GradientHeader  from "@/components/cutsom-headers/Header";
import { NotificationItem, dummyNotifications } from "@/data/notifications";
import { formatDistanceToNow } from "date-fns";

export default function Notification() {
  const { notification } = useNotification();

  const realNotification: NotificationItem[] = notification
    ? [
        {
          id: "real",
          title: notification.request.content.title ?? "No Title",
          message: notification.request.content.body ?? "No Body",
          image:
            "https://img.icons8.com/fluency/48/appointment-reminders.png",
          date: formatDistanceToNow(notification.date, { addSuffix: true }),
        },
      ]
    : [];

  const allNotifications = [...realNotification, ...dummyNotifications];

  const renderItem = ({ item }: { item: NotificationItem }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.icon} />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.message}</Text>
        <Text style={styles.time}>{item.date}</Text>
      </View>
    </View>
  );

  return (
    <>
      <GradientHeader title="Notifications" wishlist={true} />
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <FlatList
          data={allNotifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#f8f8f8",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
  },
  icon: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontWeight: "600",
    fontSize: 16,
  },
  description: {
    marginTop: 4,
    fontSize: 14,
    color: "#555",
  },
  time: {
    marginTop: 4,
    fontSize: 12,
    color: "#999",
  },
});
