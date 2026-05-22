const User = require('../entities/UserEntity');
const { fetchUser } = require('../repository/UserRepo');
const { getProfileImagePath, getProfileVideoPath } = require('../utils/MultiMediaPaths');
const { isValid } = require('../utils/Utils');

const fs = require('fs');

exports.getUser = async (req, res, next) => {
    if(!isValid(req, next))
        return;
        
    const userId = req.query.userId;
    try{
        const user = await fetchUser(userId); 
        if (user) {
            const userId = user._id;
            const imageUrl = `http://localhost:8080/profile_images/PROFILE_IMG_${userId}`
            user.imageUrl = imageUrl;
            return res.status(200).json({
                message: 'User fetched successfully.',
                user: user
            });
        } else {
            return res.status(400).json({
                message: 'User not found'
            });
        }       
    }catch(err){
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};

exports.getMeUser = async (req, res, next) => {
    if(!isValid(req, next))
        return;
        
    const userId = req.userId;
    try{
        const user = await fetchUser(userId); 
        if (user) {                    
            return res.status(200).json({
                message: 'User fetched successfully.',
                user: user
            });
        } else {
            return res.status(400).json({
                message: 'User not found'
            });
        }       
    }catch(err){
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
};

// userData = {firstName, lastName, address, bio, imageUrl, videoUrl, password, status}
exports.updateUser = async (req, res, next) => {
   
    const userId = req.userId;
    const userData = req.body;

    try {
        const user = await User.findOne({ '_id': userId });
        if (user) {
            if(userData.firstName)
                user.firstName = userData.firstName;
            if(userData.lastName)
                user.lastName = userData.lastName;
            if(userData.address)
                user.address = userData.address;
            if(userData.bio)
                user.bio = userData.bio;
            if(userData.imageUrl)
                user.imageUrl = userData.imageUrl;
            if(userData.contactNumber)
                user.mobile = userData.contactNumber;
            if(userData.videoUrl)
                user.videoUrl = userData.videoUrl;

            const updatedUser = await user.save();

            updatedUser.password = undefined;

            return res.status(200).json({
                message: 'User updated successfully',
                user: updatedUser
            });
        }else{
            return res.status(400).json({
                message: 'User not found'
            });
        }
    }catch(err){
        if (!err.statusCode) {
            err.statusCode = 500;
        }
        next(err);
    }
}

exports.uploadProfileImage = async (req, res, next) => {
    if(!isValid(req, next))
        return;

    const userId = req.userId;
    const image = req.files.profileImage
    const profileImagePath = getProfileImagePath(userId);

    image.mv(profileImagePath, async (error) => {
        if (error) {
            console.log('profile image upload failed, error ->',`${error}`);
            next(error);
        }else{               
            const profileImageUrl = `${process.env.BASE_URL}/profile_images/PROFILE_IMG_${userId}.jpg`;
            const user = await fetchUser(userId);
            user.imageUrl = profileImageUrl;
            user.save();
            console.log('profile image uploaded');
            return res.status(200).json({
                message: 'Profile image uploaded successfully',
                profileImageUrl: profileImageUrl
            });
        }
      })
}

exports.uploadProfileVideo = async (req, res, next) => {
    if(!isValid(req, next))
        return;

    const video = req.files.profileVideo
    const profileVideoPath = getProfileVideoPath(video);

     video.mv(profileVideoPath, (error) => {
        if (error) {
            next(error);
        }else{
            return res.status(200).json({
                message: 'Profile video uploaded successfully',
                profileVideoUrl: `http://localhost:8080/profile_videos/${video.name}`
            });
        }
      })
}
