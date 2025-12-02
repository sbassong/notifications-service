const admin = require("firebase-admin");
const webpush = require("web-push");

// initialize Firebase (mobile)
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// init web push
webpush.setVapidDetails(
  `mailto:${process.env.EMAIL_ACCOUNT}`,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

const sendToMobile = async (token, title, body) => {
  try {
    await admin.messaging().send({
      token: token,
      notification: { title, body },
    });
    console.log(`[FCM] Sent to ${token.substr(0, 10)}...`);
  } catch (error) {
    console.error(`[FCM] Error:`, error.message);
    if (error.code === "messaging/registration-token-not-registered") {
      return "DELETE"; // specific signal to delete this token
    }
  }
};

const sendToWeb = async (subscription, title, body) => {
  try {
    const payload = JSON.stringify({ title, body });
    await webpush.sendNotification(subscription, payload);
    console.log(`[Web] Sent to endpoint...`);
  } catch (error) {
    console.error(`[Web] Error:`, error.message);
    if (error.statusCode === 410) return "DELETE";
  }
};

module.exports = { sendToMobile, sendToWeb };
