const APIFeatures = require('../utils/apiFeatures');
const catchAsync = require('../utils/catchAsync');
exports.getAll=(Model)=>{
   return catchAsync(async(req,res,next)=>{
    // console.log(req.query)
        const features = new APIFeatures(Model.find(),req.query)
        .sort().paginate();
        const doc = await features.query;
        res.status(200).json({
            status:'success',
            data:{data:doc},
            result:doc.length
        })
    })
}
exports.getOne = (Model)=>{
    return catchAsync(async(req,res,next)=>{
        let query = Model.findById(req.params.id);
        const doc = await query;
        res.status(200).json({
            status:'success',
            data:{data:doc}
        })
    })
}
exports.createOne = (Model)=>{
    return catchAsync(async(req,res,nex)=>{
        const doc = await Model.create(req.body);
        res.status(201).json({
            status:'success',
            data:{data:doc}
        })
    })
}



exports.updateOne = (Model)=>{
    return catchAsync(async(req,res,next)=>{
        const doc = await Model.findById(req.params.id);
        Object.assign(doc,req.body)
        await doc.save();
        res.status(200).json({
            status:'success',
            data:{data:doc}
        })
    })
}
