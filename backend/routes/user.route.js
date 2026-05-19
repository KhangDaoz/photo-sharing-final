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

router.get('/:id', async (req, res) => {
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