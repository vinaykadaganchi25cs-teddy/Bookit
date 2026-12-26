const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

module.exports = async function authenticate(req, res, next) {
  const match = /^Bearer +([^\s]+)$/i.exec(req.headers.authorization || "");
  if (!match) return res.sendStatus(401);

  const token = match[1];
  try {
    const claims = jwt.verify(token, process.env.SECRET_KEY, { algorithms: ["HS256"] });
    if (typeof claims._id !== "string") return res.sendStatus(401);

    const user = await User.findOne({ _id: claims._id, "tokens.token": token });
    if (!user) return res.sendStatus(401);
    req.token = token;
    req.rootUser = user;
    req.userID = user._id;
  } catch {
    return res.sendStatus(401);
  }
  next();
};
