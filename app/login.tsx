import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext"; // Path'i düzenle
export default function Login() {
  const router = useRouter();
  const { setUser, setIsLoggedIn } = useAuth(); // Context'ten bunları al
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // 1. OTURUM KONTROLÜ
  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (state) => {
      if (state === "background" || state === "inactive") {
        console.log("Uygulama kapandı, oturum temizleniyor");

        await AsyncStorage.removeItem("user");
        await AsyncStorage.removeItem("isLoggedIn");
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        "http://192.168.1.113:8080/api/users/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: email,
            password: password,
          }),
        },
      );

      const data = await response.json(); // Backend'den gelen kullanıcı verisi

      if (response.ok) {
        // 1. Veriyi kaydet
        await AsyncStorage.setItem("user", JSON.stringify(data));
        await AsyncStorage.setItem("isLoggedIn", "true");

        // 2. CONTEXT'İ GÜNCELLE (Burası kritik nokta!)
        setUser(data); // <--- Artık user'ı dolduruyoruz
        setIsLoggedIn(true); // <--- Giriş durumunu true yapıyoruz

        // 3. Yönlendir
        router.replace("/(tabs)");
      } else {
        Alert.alert("Hata", data.message || "Giriş bilgileri hatalı.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Bağlantı Sorunu", "Backend sunucusuna ulaşılamadı.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerArea}>
        <Text style={styles.title}>🍳 Evde Ne Var</Text>
        <Text style={styles.subtitle}>Lezzete kaldığın yerden devam et</Text>
      </View>

      <View style={styles.formArea}>
        <TextInput
          placeholder="E-posta veya Kullanıcı Adı"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Şifre"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.button, isLoading && { backgroundColor: "#ffca99" }]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Giriş Yap</Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.registerButton}
        onPress={() => router.push("/register")}
      >
        <Text style={styles.registerText}>
          Hesabınız yok mu?{" "}
          <Text style={{ textDecorationLine: "underline" }}>Kaydolun</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f7fb",
    padding: 25,
    justifyContent: "space-between",
    paddingVertical: 80,
  },
  headerArea: {
    alignItems: "center",
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: "#333",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#777",
  },
  formArea: {
    width: "100%",
  },
  input: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#eee",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#ff7a00",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 10,
    elevation: 5,
    shadowColor: "#ff7a00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
  },
  registerButton: {
    alignItems: "center",
  },
  registerText: {
    color: "#555",
    fontSize: 15,
  },
});
