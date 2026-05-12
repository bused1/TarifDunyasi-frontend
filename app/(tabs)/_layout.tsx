import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#ff7a00", // Aktif olan ikonun rengi (Turuncu)
        tabBarInactiveTintColor: "#8e8e93", // Aktif olmayan ikonun rengi
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 5,
          height: 70,
          paddingBottom: 10,
        },
        headerShown: false, // Üst başlığı gizlemek istersen
      }}
    >
      {/* Ana Sayfa (Eğer index.tsx ise) */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Ana Sayfa",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Tarifler Sekmesi */}
      <Tabs.Screen
        name="tarif"
        options={{
          title: "Tarifler",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Favoriler Sekmesi */}
      <Tabs.Screen
        name="favorite"
        options={{
          title: "Favoriler",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? "heart" : "heart-outline"} // Seçiliyken içi dolu kalp
              size={size}
              color={focused ? "#ff4757" : color} // Seçiliyken kırmızı kalp
            />
          ),
        }}
      />

      {/* Profil Sekmesi */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
