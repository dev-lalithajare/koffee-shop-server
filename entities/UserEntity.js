const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
      type: String,
      required: true
    },
    mobile:{
        type: String,
        required: false
    },
    bio: {
        type: String,
        required: false
    },
    imageUrl: {
        type: String,
        required: false
    },
    password: {
      type: String,
      required: true
    },
    username: {
      type: String,
      required: true
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  },
    { timestamps: true }
  );
  
  module.exports = mongoose.model('User', userSchema);