// data/notifications.ts

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  image?: string;
  date: string; // ISO string
};

export const dummyNotifications: NotificationItem[] = [
  {
    id: "1",
    title: "Order Confirmed",
    message: "Your order #9876 has been successfully placed!",
    image: "https://via.placeholder.com/60", // Dummy image
    date: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Shipping Update",
    message: "Your order is out for delivery 🚚",
    image: "https://via.placeholder.com/60",
    date: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
  },
  {
    id: "3",
    title: "New Offer",
    message: "Flat 50% off on selected items for the weekend!",
    image: "https://via.placeholder.com/60",
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
  },
  {
    id: "4",
    title: "Welcome to TrendyThreads!",
    message: "Thank you for signing up. Start exploring your style.",
    image: "https://via.placeholder.com/60",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
];
