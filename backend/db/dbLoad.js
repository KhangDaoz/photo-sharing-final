import mongoose from "mongoose";
import models from "./data/models.js";
import User from "../models/user.model.js";
import Photo from "../models/photo.model.js";
import dbConnect from "./dbConnect.js";
import dns from 'dns';
import bcrypt from 'bcrypt';

dns.setServers(['1.1.1.1', '8.8.8.8'])

// Login names and passwords for seed users
const seedCredentials = {
  "57231f1a30e4351f4e9f4bd7": { login_name: "ian", password: "password" },
  "57231f1a30e4351f4e9f4bd8": { login_name: "ellen", password: "password" },
  "57231f1a30e4351f4e9f4bd9": { login_name: "peregrin", password: "password" },
  "57231f1a30e4351f4e9f4bda": { login_name: "rey", password: "password" },
  "57231f1a30e4351f4e9f4bdb": { login_name: "april", password: "password" },
  "57231f1a30e4351f4e9f4bdc": { login_name: "john", password: "password" },
};

async function dbLoad() {
  await dbConnect();
  await User.deleteMany({});
  await Photo.deleteMany({});

  const userModels = models.userListModel();
  const mapFakeId2RealId = {};
  for (const user of userModels) {
    const creds = seedCredentials[user._id];
    const hashedPassword = await bcrypt.hash(creds ? creds.password : "password", 10);
    const userObj = new User({
      login_name: creds.login_name,
      password: hashedPassword,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
    try {
      await userObj.save();
      mapFakeId2RealId[user._id] = userObj._id;
      user.objectID = userObj._id;
      console.log(
        "Adding user:",
        user.first_name + " " + user.last_name,
        " with ID ",
        user.objectID,
      );
    } catch (error) {
      console.error("Error create user", error);
    }
  }
  const photoModels = [];
  const userIDs = Object.keys(mapFakeId2RealId);
  userIDs.forEach(function (id) {
    photoModels.push(...models.photoOfUserModel(id));
  });
  for (const photo of photoModels) {
    const photoObj = await Photo.create({
      file_name: photo.file_name,
      date_time: photo.date_time,
      user_id: mapFakeId2RealId[photo.user_id],
    });
    photo.objectID = photoObj._id;
    if (photo.comments) {
      photo.comments.forEach(function (comment) {
        photoObj.comments = photoObj.comments.concat([
          {
            comment: comment.comment,
            date_time: comment.date_time,
            user_id: comment.user.objectID,
          },
        ]);
        console.log(
          "Adding comment of length %d by user %s to photo %s",
          comment.comment.length,
          comment.user.objectID,
          photo.file_name,
        );
      });
    }
    try {
      await photoObj.save();
      console.log(
        "Adding photo:",
        photo.file_name,
        " of user ID ",
        photoObj.user_id,
      );
    } catch (error) {
      console.error("Error create photo", error);
    }
  }
  mongoose.disconnect();
}

dbLoad();