import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Animated, StyleSheet, View } from "react-native";
import { getItem } from "../../services/storage";

export default function Splash({ navigation }) {
  const { i18n } = useTranslation();
  const fadeAnim = useRef(new Animated.Value(1)).current; 

  useEffect(() => {
    (async () => {
      try {
        const saved = await getItem("Language");
        if (saved?.language) {
          i18n.changeLanguage(saved.language);
        }
      } catch (e) {
        console.warn("Error loading saved language:", e);
      }
    })();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true
      }).start(() => {
        navigation.replace("Main"); 
      });
    }, 0); 

    return () => clearTimeout(timer);
  }, [fadeAnim, navigation]);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../../assets/images/appLogo.png")}
        style={[styles.logo, { opacity: fadeAnim }]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#424443", 
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 200,
    height: 200
  },
});