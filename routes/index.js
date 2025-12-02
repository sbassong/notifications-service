const Router = require("express").Router();
const {subscribe, triggerEvent} = require("../controllers");

Router.post("/subscribe", subscribe);
Router.post("/trigger", triggerEvent);

module.exports = Router;
