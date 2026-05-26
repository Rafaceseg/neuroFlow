const domain = process.env.REPLIT_DEV_DOMAIN ?? "";
const apiUrl = domain
  ? `https://${domain}/api`
  : "http://localhost:80/api";

/** @type {import('expo/config').ExpoConfig} */
module.exports = {
  name: "NeuroFlow",
  slug: "neuroflow",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "neuroflow",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  splash: {
    image: "./assets/images/icon.png",
    resizeMode: "contain",
    backgroundColor: "#F4F1FA",
  },
  ios: {
    bundleIdentifier: "com.neuroflow.app",
    buildNumber: "1",
    supportsTablet: false,
  },
  android: {
    package: "com.neuroflow.app",
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: "./assets/images/icon.png",
      backgroundColor: "#F4F1FA",
    },
  },
  web: {
    favicon: "./assets/images/icon.png",
  },
  plugins: [
    [
      "expo-router",
      {
        origin: "https://replit.com/",
      },
    ],
    "expo-font",
    "expo-web-browser",
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    apiUrl,
    eas: {
      projectId: "neuroflow-app",
    },
  },
};
