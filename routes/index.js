const Router = require("express").Router();
const {subscribe, triggerEvent} = require("../controllers");

Router.post("/subscribe", subscribe);
Router.post("/trigger-event", triggerEvent);

module.exports = Router;
