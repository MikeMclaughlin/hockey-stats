"use strict";
module.exports = function (req, res) {
  req.url = "/api/odds-snapshot";
  return require("../server.js")(req, res);
};
