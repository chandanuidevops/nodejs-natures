const User = require('../models/userModel');
const multer = require('multer');
const sharp = require('sharp');
exports.getAll = async(req,res,next)=>{
    try {
        const users = await User.find();
        res.status(200).json({
            status:'success',
            data:users
        })
    } catch (error) {
           res.status(400).json({
            status:'failed',
            error:error.message
        });
    }
}
// const diskStorage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'public/img/users')
//   },
//   filename: function (req, file, cb) {

   
//     const ext = file.mimetype.split('/')[1];

//       cb(null, `user-${req.user.id}-${Date.now()}.${ext}`)

//   }
// });
const multerStorage = multer.memoryStorage()
const multerFilter = (req,file,cb)=>{
    if(file.mimetype.startsWith('image')){
        cb(null,true)
    }else{
        cb( new Error('Not an image! Please upload only image') )
    }
}

exports.resizeUserPhoto = async(req ,res ,next)=>{
  
    if(!req.file) return next();
    req.file.filename =`user-${req.user.id}-${Date.now()}.jpeg`;
    await sharp(req.file.buffer)
    .resize(500,500)
    .toFormat('jpeg')
    .jpeg({quality:90})
    .toFile(`public/img/users/${req.file.filename}`);
    next()
}

const upload = multer({ storage: multerStorage,fileFilter:multerFilter })
exports.uploadUserPhoto = upload.single('photo')
exports.updateMe = async(req,res,next)=>{

    try {
        if(req.body.password || req.body.confirmPassword) {
            throw new Error('This is not for password update')
        }
        const updateBody = {
            name:req.body.name,
            email:req.body.email
        }
        if(req.file){
            updateBody.photo = req.file.filename
        }
        const updatedUser = await User.findByIdAndUpdate(req.user.id,updateBody,
            {
                new:true,
                runValidators:true
            }
        )
            res.status(200).json({
            status:'success',
            data:updatedUser
        })
    } catch (error) {
         res.status(400).json({
            status:'failed',
            error:error.message
        })
    }
}

exports.getMe = async(req,res,next)=>{
    req.params.id = req.user.id;
    next()
}
exports.getUser = async(req,res,next)=>{
    try {
        const user = await User.findById(id);
                res.status(200).json({
                status:'success',
                data:user
            })
        
    } catch (error) {
           res.status(400).json({
            status:'failed',
            error:error.message
        })
    }
}