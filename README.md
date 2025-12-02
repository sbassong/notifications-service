# Notification Microservice

A dedicated microservice for managing cross-platform push notifications. This service acts as a centralized "Dispatcher": it manages device subscriptions (for both Mobile/FCM and Web/VAPID) and sends notifications based on pre-defined event templates.

This service is intended to be used by client applications to register devices, and by backend systems to trigger alerts.

## Communication Contract

This service provides two primary endpoints: one for client devices to subscribe to notifications, and one for internal services to trigger them.

---

### 1. Device Subscription (Client Integration)

Registers a user's device (Mobile or Web) to receive notifications. The client application must obtain the push token from the native provider (FCM or Browser) before calling this endpoint.

#### How to REQUEST Data

You must send subscription details to the `/subscribe` endpoint using the `POST` method and `application/json` content type.

- **Endpoint:** `POST /subscribe`
- **Method:** `POST`
- **Body Type:** `application/json`
- **Required Fields:** `userId`, `platform` (must be `'mobile'` or `'web'`), `pushToken`.

#### Example Call (JavaScript `fetch`)

```javascript
// Data obtained from React Native Firebase (Mobile) or Navigator (Web)
const subscriptionData = {
  userId: "64f123456789...", // logged-in user's ID
  platform: "mobile",  // or "web"
  pushToken: "fcm_token_string_from_firebase_sdk..." 
  // for web, pushToken would be the JSON subscription object
};

const serviceUrl = "http://localhost:3001/notifications/subscribe";

try {
  const response = await fetch(serviceUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
      // "Authorization": "Bearer <token>" // If auth middleware is enabled
    },
    body: JSON.stringify(subscriptionData)
  });

  const responseData = await response.json();

  if (response.ok) {
    console.log("Device subscribed:", responseData);
  } else {
    console.error("Subscription failed:", responseData.error);
  }
} catch (error) {
  console.error("Network error:", error.message);
}
```

#### How to RECEIVE Data

**On Success (HTTP Status `201 Created` or `200 OK`)**

The service confirms the device is registered. It is idempotent (safe to retry).

```json
{
  "message": "Device subscribed"
}
```

**On Error (HTTP Status `400 Bad Request`)**

If required fields are missing.

```json
{
  "error": "Missing fields"
}
```

---

### 2. Trigger Event (Internal Use)

Triggers a notification for a specific user. The service looks up all registered devices for that user and dispatches the message using a server-side template.

#### How to REQUEST Data

You must send event details to the `/trigger-event` endpoint using the `POST` method.

- **Endpoint:** `POST /trigger-event`
- **Method:** `POST`
- **Body Type:** `application/json`
- **Required Fields:** `userId`, `event` (must match a code in `config/templates.js`).
- **Optional Fields:** `data` (object containing dynamic text variables).

#### Example Call (JavaScript `fetch`)

```javascript
const eventData = {
  userId: "64f123456789...", // same id as subscriber
  event: "WELCOME_MESSAGE",
  data: {
    name: "Najma" // placeholder data to inject into the template
  }
};

const serviceUrl = "http://localhost:3001/notifications/trigger-event";

try {
  const response = await fetch(serviceUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(eventData)
  });

  const responseData = await response.json();

  if (response.ok) {
    console.log("Notification sent:", responseData);
  } else {
    console.error("Dispatch failed:", responseData.error);
  }
} catch (error) {
  console.error("Network error:", error.message);
}
```

#### How to RECEIVE Data

**On Success (HTTP Status `200 OK`)**

Returns a summary of the dispatch operation.

```json
{
  "message": "Notification processed for 2 devices."
}
```

**On Error (HTTP Status `400 Bad Request`)**

If the `event` code provided does not exist in the service's template configuration.

```json
{
  "error": "Unknown event: INVALID_CODE"
}
```

---

## Getting Started: Running the Service Locally

1.  **Install dependencies:**

    ```bash
    npm install
    ```

2.  **Set up environment variables:**
    Create a `.env` file in the root. You must generate VAPID keys for Web Push support (use `npx web-push generate-vapid-keys`).

    ```.env
    PORT=3001
    MONGO_URI=mongodb://localhost:27017/karta_notifications
    
    # Web Push Configuration
    VAPID_PUBLIC_KEY=YourPublicKeyHere
    VAPID_PRIVATE_KEY=YourPrivateKeyHere
    ```

3.  **Set up Firebase Credentials:**
    Download your Service Account JSON from the Firebase Console (Project Settings > Service Accounts).
    * Rename the file to `firebase-service-account.json`.
    * Place it in the `config/` directory.

4.  **Start the server:**
    ```bash
    npm start
    ```
    The service will be running on `http://localhost:3001`.