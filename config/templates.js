const templates = {
  WELCOME_MESSAGE: (data) => ({
    title: "Welcome to Karta!",
    body: `Hello ${data?.name || "Traveler"}, we are glad to have you.`,
  }),
  POI_NEARBY: (data) => ({
    title: "New Service Detected",
    body: `A new ${data?.type} is available near your location.`,
  }),
  // Keep adding more events here without touching the database
};

module.exports = templates;
