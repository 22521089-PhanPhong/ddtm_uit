const { JsonWebTokenError } = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const skey = process.env.SECRET_KEY;

// Tạo người dùng mới
const registerUser = async (req, res) => {
  try {
    const { name, uid, password } = req.body;
    const findUser = await User.findOne({ uid });
    if (findUser) {
      return res.status(400).json({ message: "User already existed!" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, uid, password: hashedPassword });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { uid, password } = req.body;
    if (!password || !uid) {
      return res.status(400).json({ message: "Missing Field!" });
    }

    const user = await User.findOne({ uid });
    if (!user) {
      return res.status(404).json({ message: "User Not Found!" });
    }
    console.log(user);
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Credential!" });
    }
    const token = jwt.sign({ uid: user.uid, name: user.name }, skey, {
      expiresIn: "1h",
    });
    res.status(201).json({ token: token, uid: user.uid, name: user.name });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerUser, loginUser };
