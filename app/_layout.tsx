import { Redirect, Slot, useSegments } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";

function RootLayoutNav() {
  const { isLoggedIn } = useAuth();
  const segments = useSegments();

  // 1. Yüklenme durumu
  if (isLoggedIn === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#ff7a00" />
      </View>
    );
  }

  // 2. Rota mantığı
  const currentRoute = segments[0] || "";
  const inAuthGroup = currentRoute === "login" || currentRoute === "register";

  // 3. Yönlendirmeleri useEffect yerine Redirect ile yap
  if (!isLoggedIn && !inAuthGroup) {
    return <Redirect href="/login" />;
  }

  if (isLoggedIn && inAuthGroup) {
    return <Redirect href="/(tabs)" />;
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
