import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// Veri tipi tanımı
type Recipe = {
  id: number;
  title: string;
  image: string;
  describe: string;
};

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, isLoggedIn } = useAuth();
  // Detay Modal ve Favori State'leri
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const API_BASE_URL = "http://192.168.1.113:8080";

  // Sayfa açıldığında tüm tarifleri getir
  useEffect(() => {
    handleSearch("");
  }, []);

  // Arama Fonksiyonu
  const handleSearch = async (text: string) => {
    setLoading(true);
    try {
      const url =
        text.trim() === ""
          ? `${API_BASE_URL}/recipes/all`
          : `${API_BASE_URL}/recipes/search?query=${text}`;

      const response = await fetch(url);
      const data = await response.json();
      setRecipes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Arama hatası:", error);
      Alert.alert("Bağlantı Hatası", "Sunucuya ulaşılamadı.");
    } finally {
      setLoading(false);
    }
  };

  // Favori İşlemi (Ekle/Çıkar)
  const toggleFavorite = async (recipeId: number) => {
    // 3. Kullanıcı giriş yapmamışsa uyar ve işlemi durdur
    if (!isLoggedIn || !user?.id) {
      Alert.alert("Uyarı", "Favorilere eklemek için önce giriş yapmalısınız.");
      return;
    }

    try {
      // 4. Sabit '1' yerine artık 'user.id' kullanıyoruz
      const response = await fetch(
        `${API_BASE_URL}/favorites/toggle?userId=${user.id}&recipeId=${recipeId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        },
      );

      const message = await response.text();

      if (response.ok) {
        // Görsel güncellemeyi yap
        if (favorites.includes(recipeId)) {
          setFavorites(favorites.filter((id) => id !== recipeId));
        } else {
          setFavorites([...favorites, recipeId]);
        }
        console.log("Sunucu yanıtı:", message);
      }
    } catch (error) {
      console.error("Favori işlemi hatası:", error);
      Alert.alert("Hata", "İşlem şu an gerçekleştirilemiyor.");
    }
  };

  // Detay Sayfasını Açma
  const openDetail = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setDetailVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Lezzet Keşfi 🔍</Text>

      {/* Arama Çubuğu */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color="#999"
          style={styles.searchIcon}
        />
        <TextInput
          placeholder="Yemek veya tarif ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          onSubmitEditing={() => handleSearch(searchQuery)}
          style={styles.searchInput}
        />
        {searchQuery !== "" && (
          <TouchableOpacity
            onPress={() => {
              setSearchQuery("");
              handleSearch("");
            }}
          >
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Yükleme Ekranı veya Liste */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#ff7a00"
          style={{ marginTop: 50 }}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {recipes.map((item) => (
            <View key={item.id} style={styles.cardWrapper}>
              {/* Kart Butonu */}
              <TouchableOpacity
                style={styles.recipeCard}
                onPress={() => openDetail(item)}
              >
                <Image source={{ uri: item.image }} style={styles.cardImage} />
                <View style={styles.cardInfo}>
                  <Text style={styles.recipeTitle}>{item.title}</Text>
                </View>
              </TouchableOpacity>

              {/* Favori (Kalp) Butonu */}
              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={() => toggleFavorite(item.id)}
              >
                <Ionicons
                  name={favorites.includes(item.id) ? "heart" : "heart-outline"}
                  size={26}
                  color={favorites.includes(item.id) ? "#e74c3c" : "#fff"}
                />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {/* TARİF DETAY MODALI */}
      <Modal visible={detailVisible} animationType="slide" transparent={false}>
        {selectedRecipe && (
          <View style={styles.modalFullContainer}>
            <Image
              source={{ uri: selectedRecipe.image }}
              style={styles.modalImage}
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setDetailVisible(false)}
            >
              <Ionicons name="close" size={30} color="white" />
            </TouchableOpacity>

            <View style={styles.modalDetailBody}>
              <Text style={styles.modalTitle}>{selectedRecipe.title}</Text>
              <View style={styles.divider} />
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalDesc}>{selectedRecipe.describe}</Text>
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

// Tasarım (CSS)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fbfbfb",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 55,
    elevation: 5,
    marginBottom: 20,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16 },
  listContent: { paddingBottom: 30 },
  cardWrapper: { position: "relative", marginBottom: 20 },
  recipeCard: {
    backgroundColor: "white",
    borderRadius: 20,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  cardImage: { width: "100%", height: 200 },
  cardInfo: { padding: 15 },
  recipeTitle: { fontSize: 20, fontWeight: "bold", color: "#333" },
  recipeDesc: { fontSize: 14, color: "#777", marginTop: 5 },
  favoriteButton: {
    position: "absolute",
    top: 15,
    right: 15,
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: 8,
    borderRadius: 25,
  },
  // Modal Stilleri
  modalFullContainer: { flex: 1, backgroundColor: "white" },
  modalImage: { width: "100%", height: 350 },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 5,
  },
  modalDetailBody: {
    flex: 1,
    padding: 25,
    marginTop: -30,
    backgroundColor: "white",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  divider: {
    height: 3,
    width: 60,
    backgroundColor: "#ff7a00",
    marginBottom: 15,
  },
  modalDesc: {
    fontSize: 16,
    color: "#444",
    lineHeight: 24,
    textAlign: "justify",
  },
});
