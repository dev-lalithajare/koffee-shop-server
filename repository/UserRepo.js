const User = require('../entities/UserEntity');
const Otp = require('../entities/OtpEntity');
const bcrypt = require('bcryptjs');

const fetchUser = async (userId) => {
    let user = await User.findOne({ _id: userId });
    return user;
}

const fetchUserByEmail = async (email) => {
    console.log("fetching user with email: " + email);
    let user = await User.findOne({ email: email });
    return user;
}

const fetchUserByUsername = async (username) => {
    let user = await User.findOne({ username: username });
    return user;
}

const updatePassword = async (loadedUser, newPassword) => {
    var pwdHash = await bcrypt.hash(newPassword, 12);
    if (pwdHash != null) {
        loadedUser.password = pwdHash;
        var isSaved = await loadedUser.save();
        return isSaved;
    }
    return false;
}

const updateOTP = async (email, otp) => {
    try{
        let otpObj = await Otp.findOne({email: email});
        if(otpObj == null){
            otpObj = new Otp({email: email, otp: otp});
            await otpObj.save();
        }else{
            otpObj.otp = otp;
            otpObj.save();
        }
        return true;
    }catch(err){
        return false;
    }
}

const verifyOTP = async (email, otp) => {
    try{
        const otpObj = await Otp.findOne({email: email});
        if(otpObj.otp == otp){
            return true;
        }else{
            return false;
        }
    }catch(err){
        return false;
    }
}

exports.fetchUser = fetchUser;
exports.fetchUserByEmail = fetchUserByEmail;
exports.fetchUserByUsername = fetchUserByUsername;
exports.updatePassword = updatePassword;
exports.updateOTP = updateOTP;
exports.verifyOTP = verifyOTP;