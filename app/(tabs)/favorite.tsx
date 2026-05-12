import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Favorite() {
  const { user, isLoggedIn } = useAuth(); // Global context'ten alıyoruz
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavorites = async () => {
    // 1. ADIM: Context'ten gelen kullanıcıyı kontrol et
    console.log("DEBUG - AuthContext User:", user);

    if (!isLoggedIn || !user || !user.id) {
      console.log("DEBUG - Kullanıcı girişi yok veya ID eksik!");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const url = `http://192.168.1.113:8080/favorites/user/${user.id}`;
      const response = await fetch(url);
      const rawText = await response.text();

      // 3. ADIM: Veriyi JSON'a çevir
      if (response.ok) {
        const data = JSON.parse(rawText);
        if (Array.isArray(data)) {
          setFavorites(data);
        } else {
          console.log("DEBUG - Beklenen format dizi değil!");
        }
      } else {
      }
    } catch (error) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Ekran her odaklandığında veriyi yenile
  useFocusEffect(
    useCallback(() => {
      fetchFavorites();
    }, [user]),
  );

  const removeFromFavorites = async (recipeId: number) => {
    if (!user) return;
    try {
      const response = await fetch(
        `http://192.168.1.113:8080/favorites/toggle?userId=${user.id}&recipeId=${recipeId}`,
        { method: "POST" },
      );

      if (response.ok) {
        setFavorites((prev) =>
          prev.filter((fav) => fav.recipe.id !== recipeId),
        );
        Alert.alert("Başarılı", "Favorilerden kaldırıldı.");
      } else {
        Alert.alert("Hata", "Favorilerden çıkarılamadı.");
      }
    } catch (error) {
      console.error("Silme hatası:", error);
      Alert.alert("Hata", "Bir sorun oluştu.");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFavorites();
  };

  if (loading && favorites.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#ff7a00" />
        <Text style={styles.loadingText}>Lezzetler yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f8f9fa" }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ff7a00"
          />
        }
      >
        <Text style={styles.header}>Favorilerim 🧡</Text>

        {favorites.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-dislike-outline" size={100} color="#ddd" />
            <Text style={styles.emptyText}>Henüz bir favorin yok.</Text>
            <Text style={styles.subEmptyText}>
              Beğendiğin tarifleri kalbe basarak buraya ekleyebilirsin!
            </Text>
          </View>
        ) : (
          favorites.map((fav: any) => (
            <View key={fav.id} style={styles.card}>
              <Image
                source={{
                  uri:
                    fav.recipe?.image ||
                    "https://via.placeholder.com/400x200?text=Resim+Yok",
                }}
                style={styles.image}
                resizeMode="cover"
              />

              <View style={styles.cardFooter}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recipeName} numberOfLines={1}>
                    {fav.recipe?.title || "İsimsiz Tarif"}
                  </Text>
                  <View style={styles.infoRow}>
                    <Ionicons name="time-outline" size={14} color="#888" />
                    <Text style={styles.dateText}>
                      {new Date(fav.createdAt).toLocaleDateString("tr-TR")}{" "}
                      eklendi
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeFromFavorites(fav.recipe.id)}
                >
                  <Ionicons name="heart" size={28} color="#ff4757" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: { marginTop: 10, color: "#ff7a00", fontWeight: "500" },
  header: {
    fontSize: 32,
    fontWeight: "900",
    marginBottom: 25,
    marginTop: 50,
    color: "#1a1a1a",
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 120,
    paddingHorizontal: 40,
  },
  emptyText: { fontSize: 22, fontWeight: "bold", color: "#555", marginTop: 20 },
  subEmptyText: {
    fontSize: 15,
    color: "#999",
    marginTop: 10,
    textAlign: "center",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 25,
    marginBottom: 25,
    overflow: "hidden",
    elevation: 10,
  },
  image: { width: "100%", height: 220 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    alignItems: "center",
  },
  recipeName: { fontSize: 20, fontWeight: "bold", color: "#2d3436" },
  infoRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  dateText: { fontSize: 13, color: "#636e72", marginLeft: 5 },
  removeBtn: { backgroundColor: "#fff0f0", padding: 10, borderRadius: 15 },
});
