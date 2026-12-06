export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {
    colors: { navy: "#0a2a6b", deep: "#061a45", brand: "#1257d6", sky: "#e8f1fd", accent: "#1257d6", gold: "#ffc83d" },
    fontFamily: { sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"] },
    boxShadow: { card: "0 14px 34px rgba(10,42,107,.16)" },
  } },
};
