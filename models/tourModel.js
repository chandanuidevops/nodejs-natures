const mongoose = require('mongoose');
const tourSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,'Atour must have name'],
        unique:true,
        trim:true,
        maxlength:[40,'A tour have less than 40 char'],
        minlength:[10,'A tour have less than 10 char'],
    },
    slug:{
        type:String,
        trim:true
    },
    duration:{
        type:Number,
        required:[true,'A tour must have a duration']
    },
    maxGroupSize:{
        type:Number,
        required:[true,'A tour must have a group size']
    },
    difficulty:{
        type:String,
        required:[true,'A tour must have a difficulty'],
        enum:{
            values:['easy','medium','difficulty'],
            message:'Invalid difficulty'
        }
    },
    ratingsAverage:{
        type:Number,
        default:4.5,
        min:[1,'minimum rating 1'],
        max:[5,'maximum rating 5']
    },
    ratingsQuantity:{
        type:Number,
        default:0
    },
    price:{
        type:Number,
        required:[true,'A tour must have price']
    },
    discountPrice:{
        type:Number,
        validate:{
            validator:function(val){
                return val<this.price
            }
        }
    },
    summary:{
        type:String,
        trim:true
    },
    description:{
        type:String,
        trim:true
    },
    imageCover:{
        type:String,
     
    },
    // images:[String],
    createdAt:{
        type:Date,
        default:Date.now(),
        select:false,
    },
    startDates:[Date],
    secretTour:{
        type:Boolean,
        default:false
    }

});
const Tour = mongoose.model('Tour',tourSchema)
module.exports =Tour