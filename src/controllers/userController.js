const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

exports.signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ status: false, errors: errors.array() });

  const { username, email, password } = req.body;
  try {
    let user = await User.findOne({ $or: [{ email }, { username }] });
    if (user) return res.status(400).json({ status: false, message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    user = new User({ username, email, password: hashed });
    await user.save();

    return res.status(201).json({ message: 'User created successfully.', user_id: user._id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  const { email, username, password } = req.body; // accept either
  if (!password || (!email && !username)) {
    return res.status(400).json({ status: false, message: 'Provide username/email and password' });
  }
  try {
    const user = await User.findOne(email ? { email } : { username });
    if (!user) return res.status(400).json({ status: false, message: 'Invalid Username and password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ status: false, message: 'Invalid Username and password' });

    const payload = { user: { id: user._id } };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    return res.status(200).json({ message: 'Login successful.', jwt_token: token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Server error' });
  }
};
