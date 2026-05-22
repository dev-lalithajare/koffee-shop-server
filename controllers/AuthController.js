const { validationResult } = require('express-validator/check');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
var generator = require('generate-password');
var nodemailer = require('nodemailer');
const { isValid } = require('../utils/Utils');

const User = require('../entities/UserEntity');
const { fetchUserByEmail, updatePassword, updateOTP,
  verifyOTP,fetchUser, fetchUserByUsername } = require('../repository/UserRepo');
const { use } = require('../routes/AuthRoute');

exports.signup = async (req, res, next) => {
    if(!isValid(req, next))
    return;

    const { email, contactNumber, firstName, lastName, password, imageUrl, username } = req.body;

    try{
      const hashedPassword = await bcrypt.hash(password, 12);      
      const user = new User({
          email: email,
          password: hashedPassword,
          firstName: firstName,
          lastName: lastName,
          mobile: contactNumber,
          username: username,
          imageUrl: imageUrl
      });
      let result = await user.save();
      const token = jwt.sign(
        {
          email: user.email,
          userId: user._id.toString()
        },
        'somesupersecretsecret',
        { expiresIn: '24h' }
      );

      res.status(201).json({ message: 'Registration successful', userId: result._id, token: token });
    }catch(err){
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    }
};

exports.socialLogIn = async (req, res, next) => {
  if(!isValid(req, next))
  return;

  const { email, firstName, lastName, imageUrl, password, username } = req.body;

  const user = await fetchUserByUsername(username);
  if (user) {
    proceedLogin(res, user, password);
  }else{
    try{
      const hashedPassword = await bcrypt.hash(email, 12);      
      const user = new User({
          email: email,
          password: hashedPassword,
          firstName: firstName,
          lastName: lastName,
          username: email,
          imageUrl: imageUrl
      });
      let result = await user.save();
      const token = jwt.sign(
        {
          email: user.email,
          userId: user._id.toString()
        },
        'somesupersecretsecret',
        { expiresIn: '24h' }
      );

      res.status(201).json({ message: 'Registration successful', userId: result._id, token: token });
    }catch(err){
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    }
  }
};

exports.login = async (req, res, next) => {
    const { email, password } = req.body;      

    const user = await fetchUserByEmail(email);
    if (!user) {
      const error = new Error('A user with this email could not be found.');
      error.statusCode = 400;
      next(error);
      return;
    }
    
    proceedLogin(res, user, password, next);
};

proceedLogin = async (res, user, receivedPassword, next) => {
  try {
    const isPasswordValid = await bcrypt.compare(receivedPassword, user.password);
    if (!isPasswordValid) {
        const error = new Error('Wrong password!');
        error.statusCode = 401;
        next(error);
        return;
    }
    const token = jwt.sign(
      {
        email: user.email,
        userId: user._id.toString()
      },
      'somesupersecretsecret',
      { expiresIn: '24h' }
    );
    res.status(200).json({ token: token, user: user, message: 'Login successful' });
} catch(err){
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
}

exports.changePassword = async (req, res, next) => {
  const userId = req.userId;
  const { password, newPassword } = req.body;

  console.log("old pwd revd: " + password + ", new_pwd recvd: " + newPassword);

  const user = await fetchUser(userId);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 400;
    next(error);
    return;
  }

  try {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
          const error = new Error('Wrong password!');
          error.statusCode = 401;
          next(error);
          return;
      }
      const token = jwt.sign(
        {
          email: user.email,
          userId: user._id.toString()
        },
        'somesupersecretsecret',
        { expiresIn: '24h' }
      );
      const isUpdated = await updatePassword(user, newPassword);
      if (isUpdated) {
        res.status(200).json({ message: 'Password changed successfully!', userId: user._id });
      } else {
        res.status(500).json({ message: 'Unable to changed password', userId: user._id });
      }
  } catch(err){
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
  }
}

exports.forgotPassword = async (req, res, next) => {
  const email = req.body.email;

  console.log(`email recvd: ${email}`);

  var otp = generator.generate({
    length: 4,
    numbers: true
  });

  console.log(otp);

  try{
      const user = await fetchUserByEmail(email);
      if(user){
          const isUpdated = await updateOTP(user.email, otp);
          if(isUpdated){
              sendEmail(user.email, otp);
              res.status(200).json({ message: 'An email has been sent regarding password recovery', userId: user._id });
          }else{
              res.status(200).json({ message: 'Unable to generate OTP', userId: user._id });
          }
      }else{
          const error = new Error('A user with this email could not be found.');
          error.statusCode = 400;
          throw error;
      }
  }catch(err){
    if (!err.statusCode) {
        err.statusCode = 500;
    }
    next(err);
  }
}

exports.verifyOtp = async (req, res, next) => {
  const email = req.body.email;
  const otp = req.body.otp;

  try{
    const isOtpVerified = await verifyOTP(email, otp);
    if(isOtpVerified){
      res.status(200).json({ message: 'OTP verified'});
    }else{
      res.status(400).json({ message: 'OTP not verified'});
    }
  }catch(err){
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
}


function sendEmail(email, otp) {

    var transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL,
            pass: process.env.EMAIL_PWD
        }
    });

    var mailOptions = {
        name: 'aartisangrah.com',
        from: process.env.EMAIL,
        to: email,
        subject: 'Password Recovery',
        text: `${otp} is your OTP for password recovery. Enter this OTP to generate new password`
    };

    console.log('sending email to: ',`${mailOptions.to}`);

    transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
            console.log(error);
        } else {
            console.log('Email sent: ' + info.response);
        }
    });
}