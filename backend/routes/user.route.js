import express from 'express';
import User from '../models/user.model.js';
import bcrypt from 'bcrypt';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const {login_name, password, first_name, last_name, location, description, occupation} = req.body;

  if (!login_name || !login_name.trim()) {
    return res.status(400).json({ error: "login_name is required" });
  }
  if (!password || !password.trim()) {
    return res.status(400).json({ error: "password is required" });
  }
  if (!first_name || !first_name.trim()) {
    return res.status(400).json({ error: "first_name is required" });
  }
  if (!last_name || !last_name.trim()) {
    return res.status(400).json({ error: "last_name is required" });
  }

  try {
    const user = await User.findOne({login_name});
    if(user) {
      return res.status(400).json({message: 'Login name already exists'});
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      login_name,
      password: hashedPassword,
      first_name,
      last_name,
      location,
      description,
      occupation
    })

    await newUser.save();
    res.json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name
    });
  }
  catch(error) {
    console.log(error);
    res.status(500).json({message: 'Register failed'});
  }
});

router.get('/list', verifyToken, async (req, res) => {
  try {
    const users = await User.find().select('_id first_name last_name');
    res.json(users);
  }
  catch(error) {
    console.error(error);
    res.status(500).json({message: 'Failed to get all users'});
  }
})

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if(!user) {
      return res.status(400).json({message: 'Not found'})
    }
    res.json(user);
  }
  catch(error) {
    console.log(error);
    res.status(500).json({message: 'Failed to get user by id'});
  }
})

export default router;