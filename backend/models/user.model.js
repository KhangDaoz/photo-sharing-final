import mongoose from 'mongoose'

const userSchema= new mongoose.Schema({
  first_name: {
    type: String
  },
  last_name: {
    type: String
  },
  location: {
    type: String
  },
  description: {
    type: String
  },
  occupation: {
    type: String
  }
})

const User = mongoose.model("User", userSchema);

export default User;