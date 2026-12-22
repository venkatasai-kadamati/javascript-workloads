const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const token = req.headers.token;

  if (!token) {
    res.status(403).json({
      message: "bad token",
    });

    return;
  }

  const decoded = jwt.verify(token, "trello-board");
  const userId = decoded.userId;

  req.userId = userId;
  // get token from header
  // check if it's valid
  // grab the userId
  // next

  next();
}

module.exports = {
  authMiddleware,
};
