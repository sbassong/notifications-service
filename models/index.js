const mongoose = require("mongoose");

const SubscriptionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true, // for fast lookups
  },
  platform: {
    type: String,
    enum: ["mobile", "web"],
    required: true,
  },
  // expects token string For Mobile (FCM) and
  // stringified JSON object from the browser/web.
  pushToken: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

// to prevent duplicate subscriptions for the same device token
SubscriptionSchema.index({ userId: 1, pushToken: 1 }, { unique: true });

module.exports = mongoose.model("Subscription", SubscriptionSchema);
