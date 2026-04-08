const { ok } = require("../utils/response");

function health(req, res) {
  return ok(res, { status: "ok" });
}

module.exports = {
  health,
};

