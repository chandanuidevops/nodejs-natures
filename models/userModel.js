const mongoose = require('mongoose');
const validator = require('validator')
const bcrypt = require('bcrypt')
const crypto = require('crypto')
const userSchema =new mongoose.Schema({
    name:{
        type:String,
        required:[true,'Name is required']
    },
    // email:{
    //     type:String,
    //     required:[true,'Email is required'],
    //     unique:true,
    //      trim:true,
    //     lowercase:true,
    //     validate:[validator.isEmail,'Valid email is required']
    // },
    email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,   
      lowercase: true,
      trim: true,              // ← creates unique index
  
  
    validate: [validator.isEmail, 'Please provide a valid email']
  },
    password:{
        type:String,
        required:[true,'Password is required'],
        minlength:[8,'password should be atleast 8 characters'],
        select:false
    },
    confirmPassword:{
        type:String,
        required:[true,'Confirm password is required'],
        validate:{
            validator:function(val){
                return val===this.password
            },
            message:"confirm password does not math"
        }
    },
    passwordResetToken:String,
    passwordResetExpires:Date,
    photo:{type:String},
    active:{
        type:Boolean,
        default:true,
        select:false
    }
});

userSchema.pre('save',async function(next){
     if (!this.isModified('password')) return ;
    this.password=await bcrypt.hash(this.password,12);
    this.confirmPassword=undefined
});
userSchema.methods.correctPassword = async function(
    candidatePassword,
    userPassword
){
    return await bcrypt.compare(candidatePassword,userPassword)
}
userSchema.methods.createPasswordTokenName =  function(){
    const resetToken = crypto.randomBytes(32).toString('hex');
    this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetExpires = Date.now()+10*60*1000
 
    return resetToken
}
const User =  mongoose.model('User',userSchema);
module.exports = User