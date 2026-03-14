import React ,{ useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
  Alert,
  TextInput,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const BACKEND_URL = "http://10.248.57.83:5000";

export default function Dashboard() {
  const router = useRouter();
  const [status, setStatus] = useState<"Idle" | "Running" | "Completed">("Idle");
  const [prompt, setPrompt] = useState("");
  const [isListening, setIsListening] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const micScaleAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  const runAgent = async () => {
    setStatus("Running");
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    try {
      // Use custom prompt if available, otherwise hit the default /run-agent
      const endpoint = prompt.trim() ? `${BACKEND_URL}/api/chat` : `${BACKEND_URL}/run-agent`;
      const config = prompt.trim() 
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: prompt })
          }
        : { method: 'GET' };

      const res = await fetch(endpoint, config);
      const data = await res.json();
      
      setStatus("Completed");
      
      setTimeout(() => {
        router.push({
          pathname: "/results",
          params: { 
            results: prompt.trim() ? JSON.stringify([data.reply]) : JSON.stringify(data.results),
            summary: prompt.trim() ? "Direct AI response to your custom prompt." : data.summary 
          }
        });
        setStatus("Idle");
      }, 1000);
    } catch (err) {
      console.error(err);
      setStatus("Idle");
      Alert.alert("Error", "Could not reach the AI agent backend.");
    }
  };

  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      // Start "Listening" effect
      Animated.loop(
        Animated.sequence([
          Animated.timing(micScaleAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(micScaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start();
      
      // Simulate Voice-to-Text
      setTimeout(() => {
        setPrompt("What are the latest AI hardware trends?");
        setIsListening(false);
        micScaleAnim.setValue(1);
      }, 3000);
    } else {
      micScaleAnim.setValue(1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <Animated.ScrollView 
        style={[styles.scrollView, { opacity: fadeAnim }]}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>AI Agent Dashboard</Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { backgroundColor: status === "Running" ? "#00E5FF" : status === "Completed" ? "#00FFAB" : "#555" }]} />
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>

        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={runAgent}
          disabled={status === "Running"}
          style={[styles.runButtonContainer]}
        >
          <Animated.View style={[styles.runButton, { transform: [{ scale: scaleAnim }] }]}>
            <Ionicons name="play" size={32} color="#000" />
            <Text style={styles.runButtonText}>{prompt.trim() ? "Send Prompt" : "Run Agent"}</Text>
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.promptSection}>
          <Text style={styles.sectionTitle}>Custom Prompt</Text>
          <View style={styles.promptContainer}>
            <TextInput
              style={styles.input}
              placeholder="Ask anything or use voice..."
              placeholderTextColor="#666"
              value={prompt}
              onChangeText={setPrompt}
              multiline
            />
            <TouchableOpacity 
              onPress={toggleVoice} 
              style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
            >
              <Animated.View style={{ transform: [{ scale: micScaleAnim }] }}>
                <Ionicons 
                  name={isListening ? "mic" : "mic-outline"} 
                  size={24} 
                  color={isListening ? "#000" : "#00E5FF"} 
                />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Agent Tasks</Text>
          
          <View style={styles.taskCard}>
            <View style={styles.taskIconContainer}>
              <Ionicons name="newspaper-outline" size={24} color="#00E5FF" />
            </View>
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>Fetch AI News</Text>
              <Text style={styles.taskDesc}>Retrieves top stories from Hacker News</Text>
            </View>
          </View>

          <View style={styles.taskCard}>
            <View style={styles.taskIconContainer}>
              <Ionicons name="list-outline" size={24} color="#00E5FF" />
            </View>
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>Summarize Articles</Text>
              <Text style={styles.taskDesc}>AI analysis of recent headlines</Text>
            </View>
          </View>

          <View style={styles.taskCard}>
            <View style={styles.taskIconContainer}>
              <Ionicons name="flash-outline" size={24} color="#00E5FF" />
            </View>
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>Generate Insights</Text>
              <Text style={styles.taskDesc}>Quick summaries for fast reading</Text>
            </View>
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0B",
    paddingTop: 50,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 40,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: "#A0A0A5",
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  runButtonContainer: {
    marginVertical: 40,
    alignItems: "center",
  },
  runButton: {
    backgroundColor: "#00E5FF",
    width: width * 0.8,
    height: 64,
    borderRadius: 32,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#00E5FF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  runButtonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },
  taskCard: {
    backgroundColor: "#161618",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#222",
  },
  taskIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(0, 229, 255, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  taskInfo: {
    marginLeft: 16,
    flex: 1,
  },
  taskTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  taskDesc: {
    color: "#888",
    fontSize: 12,
    marginTop: 2,
  },
  promptSection: {
    marginTop: 10,
    marginBottom: 30,
  },
  promptContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  input: {
    flex: 1,
    color: "#FFF",
    fontSize: 16,
    minHeight: 50,
    textAlignVertical: "top",
  },
  voiceButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 229, 255, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  voiceButtonActive: {
    backgroundColor: "#00E5FF",
  },
});
