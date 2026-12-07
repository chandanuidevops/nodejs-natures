const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const {promisify} = require('util');
const crypto = require('crypto');
const signToken = (id)=>{
   return jwt.sign({
    id:id
    }, process.env.JWT_SECRET, { expiresIn:process.env.JWT_EXPIRES_IN });
}

const createAndSendToken = (user,statusCode,res)=>{
    const token = signToken(user._id)
    user.password = undefined;
    res.cookie('token',token)
     res.status(statusCode).json({
            status:'success',
            data : {user,token}
        });

}



exports.signup = async(req,res,next)=>{

    try {
        const newUser = await User.create({
            name:req.body.name,
            email:req.body.email,
            password:req.body.password,
            confirmPassword:req.body.confirmPassword
        });
        createAndSendToken(newUser,201,res)
   
    } catch (error) {
        res.status(400).json({
            status:'failed',
            error:error.message
        })
    }
}
exports.login = async(req ,res ,next)=>{
    const {email,password} = req.body
    try {
            if(!email || !password){
                throw new Error('Please provide email and password!d')
            }
            const user =await User.findOne({email}).select('+password -__v')
          
            if(!user || !await user.correctPassword(password,user.password)){
                  throw new Error('Invalid email or password')
            }
  createAndSendToken(user,200,res)
     
    } catch (error) {
            res.status(400).json({
            status:'failed',
            error:error.message
        })
    }

}
exports.logout = async(req ,res,next)=>{
    res.cookie('token','loggedout');
    res.status(200).json({status:'success'})
}
exports.updatePassword = async(req ,res, next)=>{

    const user = await User.findById(req.user.id);

  try {
        //check if current password is correct
     
    if (!await user.correctPassword(req.body.currentPassword,req.user.password)){
        throw new Error("invalid current password")
    }
    user.password = req.body.password;
    user.confirmPassword = req.body.confirmPassword
    await user.save();
    createAndSendToken(user,200,res)

  } catch (error) {
        res.status(401).json({
            status:'failed',
            error:error.message
        })
  }
  
}

exports.forgotPassword = async(req ,res ,next)=>{
    try {
        const user = await User.findOne({email:req.body.email});
        if(!user){
            throw new Error('There is no user with this email')
        }
        //genearate random token
        const resetToken = user.createPasswordTokenName();
        await user.save({validateBeforeSave: false});
        const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/users/resetPassword/${resetToken}`
        const message = `Forgot your password? Submit aPATCH request with your new password to : ${resetUrl}`;
        res.status(200).json({
            status:'success',
            message:'Token sent to your email',
            resetUrl
        })
    } catch (error) {
           res.status(400).json({
            status:'failed',
            error:error.message
        })
    }
 
}
exports.resetPassword = async(req,res,next)=>{
    try {
        const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const user = await User.findOne({
            passwordResetToken:hashedToken,
            passwordResetExpires:{$gte:Date.now()}
        });
     
        if(!user){
            throw new Error('Token is invalid or has expired')
        }  
        user.password =req.body.password;
        user.confirmPassword = req.body.confirmPassword   ;
        user.passwordResetToken=undefined;
        user.passwordResetExpires=undefined;
        await user.save()
        createAndSendToken(user,200,res)

    } catch (error) {
             res.status(400).json({
            status:'failed',
            error:error.message
        })
    }

}
exports.protect = async(req,res,next)=>{

      try {
            let token
            if(req.headers.authorization &&  req.headers.authorization.startsWith('Bearer')){
                token =  req.headers.authorization.split(' ')[1]
            }
            if(!token){
                throw new Error('You are not authorised')
            }
            const decode = await promisify(jwt.verify)(token, process.env.JWT_SECRET)
            
            const currentUser = await User.findById(decode.id).select('+password')
            if(!currentUser){
                throw new Error("The user belonging to this token doesn't exist")
            }
            req.user = currentUser
            res.locals.user = currentUser
     
            next()
      } catch (error) {
         res.status(401).json({
            status:'failed',
            error:error.message
        })
      }
}

