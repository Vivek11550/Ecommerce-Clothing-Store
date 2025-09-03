import { useEffect, useRef, useState } from "react";
import * as Network from "expo-network";
import Toast from "react-native-toast-message";

export default function useNetwork() {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const wasOffline = useRef(false);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const status = await Network.getNetworkStateAsync();
        const connected =
          !!status.isConnected && !!status.isInternetReachable;

          

        
        if (wasOffline.current && connected) {
          Toast.show({
            type: "success",
            text1: "You're back online 🎉",
            visibilityTime: 3000,
            topOffset: 60,
          });
        }

        wasOffline.current = !connected;
        setIsConnected(connected);
      } catch (err) {
        console.error("Network check failed:", err);
      }
    };

    checkConnection(); 
    const interval = setInterval(checkConnection, 3000); // every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return isConnected;
}
