import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function Results() {
  const router = useRouter();
  const { results, summary } = useLocalSearchParams<{ results: string; summary: string }>();
  
  const headlines = results ? JSON.parse(results) : [];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#00E5FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agent Results</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="sparkles" size={20} color="#00E5FF" />
            <Text style={styles.cardHeaderTitle}>AI Summary</Text>
          </View>
          <Text style={styles.summaryText}>{summary || "Generating summary..."}</Text>
        </View>

        <View style={styles.headlinesSection}>
          <Text style={styles.sectionTitle}>News Headlines</Text>
          {headlines.map((title: string, index: number) => (
            <View key={index} style={styles.headlineCard}>
              <Text style={styles.headlineNumber}>{index + 1}</Text>
              <Text style={styles.headlineText}>{title}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => router.push("/")}
          style={styles.runAgainButton}
        >
          <Text style={styles.runAgainText}>Run Again</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0B",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  summaryCard: {
    backgroundColor: "#161618",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(0, 229, 255, 0.2)",
    marginBottom: 32,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderTitle: {
    color: "#00E5FF",
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginLeft: 8,
  },
  summaryText: {
    color: "#E0E0E0",
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400",
  },
  headlinesSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },
  headlineCard: {
    backgroundColor: "#111",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#222",
  },
  headlineNumber: {
    color: "#00E5FF",
    fontSize: 16,
    fontWeight: "700",
    marginRight: 16,
    opacity: 0.8,
  },
  headlineText: {
    color: "#FFFFFF",
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },
  runAgainButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#00E5FF",
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
  },
  runAgainText: {
    color: "#00E5FF",
    fontSize: 16,
    fontWeight: "700",
  },
});
