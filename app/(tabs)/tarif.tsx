import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Recipe = {
  id: number;
  title: string;
  image: string;
  describe: string;
};

export default function Tarifler() {
  const { user } = useAuth();
  const [userRecipes, setUserRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State'leri
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [base64Image, setBase64Image] = useState("");
  const [newDescribe, setNewDescribe] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const API_BASE_URL = "http://192.168.1.113:8080";

  // Kullanıcının tariflerini getir (Backend'de /recipes/user/{id} endpoint'i olduğunu varsayıyoruz)
  const fetchUserRecipes = async () => {
    // Kullanıcı giriş yapmamışsa veya ID yoksa fonksiyondan çık
    if (!user || !user.id) {
      console.log("Kullanıcı ID bulunamadı.");
      return;
    }

    setLoading(true);
    try {
      // URL'yi /user/${user.id} olarak güncelledik
      const response = await fetch(`${API_BASE_URL}/recipes/user/${user.id}`);

      if (response.ok) {
        const data = await response.json();
        setUserRecipes(Array.isArray(data) ? data : []);
      } else {
        console.error("Tarifler getirilemedi, Status:", response.status);
      }
    } catch (error) {
      console.error("Yükleme hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserRecipes();
  }, [user]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setNewImageUrl(result.assets[0].uri);
      setBase64Image(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSave = async () => {
    if (!newTitle || (!base64Image && !newImageUrl) || !newDescribe) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }

    setIsSubmitting(true);

    // EĞER editingId varsa UPDATE (PUT), yoksa ADD (POST)
    const url = editingId
      ? `${API_BASE_URL}/recipes/update/${editingId}`
      : `${API_BASE_URL}/recipes/add`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST", // Düzenlemede PUT kullanıyoruz
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId, // KRİTİK: Düzenleme yaparken mevcut ID'yi gönderiyoruz
          title: newTitle,
          image: base64Image || newImageUrl,
          describe: newDescribe,
          user: { id: user.id },
        }),
      });

      if (response.ok) {
        Alert.alert(
          "Başarılı",
          editingId ? "Tarif güncellendi!" : "Yeni tarif eklendi!",
        );
        resetForm();
        fetchUserRecipes();
      }
    } catch (error) {
      Alert.alert("Hata", "Sunucuya bağlanılamadı.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleEdit = (recipe: Recipe) => {
    setEditingId(recipe.id);
    setNewTitle(recipe.title);
    setNewImageUrl(recipe.image);
    setNewDescribe(recipe.describe);
    // Sayfayı yukarı kaydırmak gerekebilir
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Sil", "Bu tarifi silmek istediğine emin misin?", [
      { text: "İptal" },
      {
        text: "Sil",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(
              `${API_BASE_URL}/recipes/delete/${id}`,
              { method: "DELETE" },
            );
            if (response.ok) fetchUserRecipes();
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  };

  const resetForm = () => {
    setEditingId(null);
    setNewTitle("");
    setNewImageUrl("");
    setBase64Image("");
    setNewDescribe("");
  };

  const renderHeader = () => (
    <View style={styles.formContainer}>
      <Text style={styles.headerTitle}>
        {editingId ? "Tarifi Düzenle ✍️" : "Yeni Tarif Oluştur 🍳"}
      </Text>
      <View style={styles.card}>
        <TextInput
          placeholder="Tarif Başlığı"
          style={styles.input}
          value={newTitle}
          onChangeText={setNewTitle}
        />

        <TouchableOpacity style={styles.imagePickBtn} onPress={pickImage}>
          <Ionicons name="camera" size={24} color="#ff7a00" />
          <Text style={styles.imagePickText}>
            {newImageUrl ? "Resmi Değiştir" : "Fotoğraf Seç"}
          </Text>
        </TouchableOpacity>

        {newImageUrl ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: newImageUrl }} style={styles.previewImage} />
          </View>
        ) : null}

        <TextInput
          placeholder="Tarif Detayları..."
          style={[styles.input, styles.textArea]}
          multiline
          value={newDescribe}
          onChangeText={setNewDescribe}
        />

        <View style={styles.buttonRow}>
          {editingId && (
            <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
              <Text style={styles.cancelBtnText}>Vazgeç</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.saveBtn,
              // Koşulu bu şekilde yazarsak TypeScript hata vermez:
              editingId ? { flex: 1, marginLeft: 10 } : {},
            ]}
            onPress={handleSave}
            disabled={isSubmitting}
          >
            <Text style={styles.saveBtnText}>
              {isSubmitting ? "Bekleyin..." : editingId ? "Güncelle" : "Paylaş"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.sectionTitle}>Eklediğim Tarifler 📖</Text>
    </View>
  );

  return (
    <FlatList
      data={userRecipes}
      keyExtractor={(item) => item.id.toString()}
      ListHeaderComponent={renderHeader}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <View style={styles.userRecipeCard}>
          <Image source={{ uri: item.image }} style={styles.smallImage} />
          <View style={styles.recipeInfo}>
            <Text style={styles.recipeTitle}>{item.title}</Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <Ionicons name="pencil" size={20} color="#3498db" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={{ marginLeft: 20 }}
              >
                <Ionicons name="trash" size={20} color="#e74c3c" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
      ListEmptyComponent={() =>
        !loading && <Text style={styles.emptyText}>Henüz tarif eklemedin.</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: 40, backgroundColor: "#f8f9fa" },
  formContainer: { padding: 20, paddingTop: 60 },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 30,
    marginBottom: 15,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 15,
    elevation: 3,
  },
  input: {
    backgroundColor: "#f1f3f5",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  textArea: { height: 80, textAlignVertical: "top" },
  imagePickBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    borderWidth: 1,
    borderColor: "#ff7a00",
    borderStyle: "dashed",
    borderRadius: 10,
    marginBottom: 15,
  },
  imagePickText: { marginLeft: 10, color: "#ff7a00", fontWeight: "bold" },
  previewImage: {
    width: "100%",
    height: 150,
    borderRadius: 10,
    marginBottom: 15,
  },
  previewContainer: {
    position: "relative",
    marginBottom: 15,
    borderRadius: 10,
    overflow: "hidden",
  },
  buttonRow: { flexDirection: "row" },
  saveBtn: {
    backgroundColor: "#ff7a00",
    padding: 15,
    borderRadius: 10,
    flex: 2,
    alignItems: "center",
  },
  saveBtnText: { color: "white", fontWeight: "bold" },
  cancelBtn: {
    backgroundColor: "#bdc3c7",
    padding: 15,
    borderRadius: 10,
    flex: 1,
    alignItems: "center",
  },
  cancelBtnText: { color: "#333", fontWeight: "bold" },
  userRecipeCard: {
    flexDirection: "row",
    backgroundColor: "white",
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    elevation: 2,
  },
  smallImage: { width: 60, height: 60, borderRadius: 8 },
  recipeInfo: {
    flex: 1,
    marginLeft: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recipeTitle: { fontSize: 16, fontWeight: "600" },
  actionButtons: { flexDirection: "row" },
  emptyText: { textAlign: "center", color: "#999", marginTop: 20 },
});
