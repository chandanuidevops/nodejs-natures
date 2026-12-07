const  sharp  = require('sharp');
const Tour = require('../models/tourModel');
const factory = require('./handleFactory');
const multer = require('multer')
exports.createTour = factory.createOne(Tour);
exports.getAllTour =  factory.getAll(Tour);
exports.getTour = factory.getOne(Tour);

const multerSorage = multer.memoryStorage();
const multerFilter = (req,file,cb)=>{
    if(file.mimetype.startsWith('image')){
        cb(null,true)
    }else{
        cb(new Error('Not an image! Please upload only image'))
    }
}
const upload = multer({storage:multerSorage,fileFilter:multerFilter})
exports.uploadTourImages = upload.fields([
    {
        name:'imageCover',
        maxCount:1
    },
    {
        name:'images',
        maxCount:3
    }
]);
exports.resizeTourImages = async (req,res,next)=>{
    if(!req.files.imageCover || !req.files.images) return next();
    req.body.imageCover = `tour-${req.params.id}-${Date.now()}-cover.jpg`;
 
    await sharp(req.files.imageCover[0].buffer)
    .resize(500,500)
    .toFormat('jpeg')
    .jpeg({quality:90})
    .toFile(`public/img/tours/${req.body.imageCover}`);
    req.body.images = [];
    await Promise.all(
        req.files.images.map(async(file,i)=>{
            const filename = `tour-${req.params.id}-${Date.now()}-${i+1}.jpg`;
            await sharp(file.buffer)
              .resize(500,500)
            .toFormat('jpeg')
            .jpeg({quality:90})
            .toFile(`public/img/tours/${filename}`);
        })
    )
    next();
}
exports.updateTour = factory.updateOne(Tour);

exports.aliasTopTours = (req, res, next) => {
 Object.defineProperty(req, 'query', { ...Object.getOwnPropertyDescriptor(req, 'query'), value:{
      limit: '5',
      sort: 'price,ratingsAverage'
    }, writable: true });

  next();
};
