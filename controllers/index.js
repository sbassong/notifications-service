const Subscription = require("../models");
const templates = require("../config/templates");
const { sendToMobile, sendToWeb } = require("../services/dispatcher");

const subscribe = async (req, res) => {
  const { userId, platform, pushToken } = req.body;

  if (!userId || !pushToken || !platform) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    // create if not exists, otherwise do nothing
    await Subscription.findOneAndUpdate(
      { userId, pushToken },
      { userId, platform, pushToken },
      { upsert: true, new: true }
    );
    res.status(201).json({ message: "Device subscribed" });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
};

const triggerEvent = async (req, res) => {
  const { userId, event, data } = req.body;

  console.log({body:req.body})
  // event validation
  const templateFn = templates[event];
  if (!templateFn) {
    return res.status(400).json({ error: `Unknown event: ${event}` });
  }

  // generate content
  const { title, body } = templateFn(data || {});
  console.log({title, body})
  try {
    const subs = await Subscription.find({ userId });

    if (subs.length === 0) {
      return res
        .status(200)
        .json({ message: "User has no registered devices." });
    }

    // Dispatch in parallel
    const promises = subs.map(async (sub) => {
      let result;
      if (sub.platform === "mobile") {
        result = await sendToMobile(sub.pushToken, title, body);
      } else if (sub.platform === "web") {
        result = await sendToWeb(sub.pushToken, title, body);
      }

      // cleanup old tokens
      if (result === "DELETE") {
        await Subscription.deleteOne({ _id: sub._id });
        console.log(`Deleted stale token for user ${userId}`);
      }
    });

    await Promise.all(promises);
    res
      .status(200)
      .json({ message: `Notification processed for ${subs.length} devices.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Dispatch failed" });
  }
};

module.exports = {
  subscribe,
  triggerEvent
}