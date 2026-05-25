import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const router = express.Router();

const JWT_SECRET = 'somethingimportant';

router.post("/login", async (req, res) => {
  const {login_name, password} = req.body;

  if (!login_name || !password) {
    return res.status(400).json({ error: "login_name and password are required" });
  }
  try {
    const user = await User.findOne({login_name});
    if(!user) {
      return res.status(400).json({message: 'User not found'});
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) {
      return res.status(400).json('Incorrect password');
    }

    const token = jwt.sign(
      {
        _id: user._id,
        login_name: user.login_name,
        first_name: user.first_name,
        last_name: user.last_name
      },
      JWT_SECRET,
      {expiresIn: '24h'}
    );

    res.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      token
    })
  }
  catch(error) {
    console.log(error.message);
    res.status(400).json({ message: 'Login failed' });
  }
});

router.post('/logout', async (req, res) => {
  res.json({ message: "Logged out successfully" });
});

export default router;