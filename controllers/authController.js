const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const {promisify} = require('util')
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
            console.log(user.password)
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
        console.log(req.body.currentPassword,req.user.password)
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
    res.status(200).json({
        data:user
    });
}

exports.forgotPassword = async(req ,res ,next)=>{
    const user = await User.findOne({email:req.body.email});
    if(!user){
        throw new Error('There is no user with this email')
    }
    //genearate random token
    const resetToken = user.createPasswordTokenName()
   // console.log(user)
}
exports.protect = async(req,res,next)=>{
    let token
    if(req.headers.authorization &&  req.headers.authorization.startsWith('Bearer')){
        token =  req.headers.authorization.split(' ')[1]
    }
      try {
            const decode = await promisify(jwt.verify)(token, process.env.JWT_SECRET)
            
            const currentUser = await User.findById(decode.id).select('+password')
            if(!currentUser){
                throw new Error("The user belonging to this token doesn't exist")
            }
            req.user = currentUser
            res.locals.user = currentUser
        //   console.log( req.user)
            next()
      } catch (error) {
         res.status(401).json({
            status:'failed',
            error:error.message
        })
      }
}