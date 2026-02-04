import React from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import WebViewComponent from "./src/components/WebView";

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="#4CAF50" />
      <WebViewComponent />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
