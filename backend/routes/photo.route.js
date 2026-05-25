import express from 'express';
import Photo from '../models/photo.model.js';
import User from '../models/user.model.js';
import mongoose from 'mongoose';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/photosOfUser/:id', verifyToken, async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if(!user) {
      return res.status(400).json({message: 'Use not found'});
    }

    const photos = await Photo.find({user_id: userId});

    const commentUserIds = new Set();
    photos.forEach(photo => {
      if(photo.comments) {
        photo.comments.forEach(comment => {
          commentUserIds.add(comment.user_id.toString());
        })
      }
    })
    
    const userMap = {};
    for(const userId of commentUserIds) {
      const u = await User.findById(userId);
      if(u) {
        userMap[userId] = {
          _id: userId,
          first_name: u.first_name,
          last_name: u.last_name
        };
      }
    }

    const data = photos.map(photo => ({
      _id: photo._id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      user_id: photo.user_id,
      comments: photo.comments.map(comment => ({
        _id: comment._id,
        comment: comment.comment,
        date_time: comment.date_time,
        user: userMap[comment.user_id.toString()] || {
          _id: comment.user_id,
          first_name: null,
          last_name: null
        }
      }))
    }))
    res.json(data);
  }
  catch(error) {
    console.log(error);
    res.status(500).json({message: 'Failed to get photos for user'});
  }
});

export default router;