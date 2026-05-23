const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// New secret every server start — old cookies become invalid automatically
const secret = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");

function setUser(user) {
  const token = jwt.sign(
    {
      _id: user._id,
      name: user.fullname,
      email: user.email,
    },
    secret,
    { expiresIn: "1h" },
  );
  return token;
}

function getUser(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, secret);
  } catch (err) {
    return null;
  }
}

module.exports = {
  setUser,
  getUser,
};
