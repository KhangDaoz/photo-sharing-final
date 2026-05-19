import express from 'express';
import User from '../models/user.model.js';

const router = express.Router();

router.get('/list', async (req, res) => {
  try {
    const users = await User.find().select('_id first_name last_name');
    res.json(users);
  }
  catch(error) {
    console.error(error);
    res.status(500).json({message: 'Failed to get all users'});
  }
})

export default router;