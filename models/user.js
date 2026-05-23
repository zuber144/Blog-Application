const mongoose=require('mongoose')
const crypto=require('crypto')
const hash=require('../service/hashPassword')
const UserSchema=new mongoose.Schema({
    fullname:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    salt:{
        type:String
    }
},{timestamps:true})

UserSchema.pre('save',function(next){

    if(!this.isModified('password'))return next()

    const salt=crypto.randomBytes(8).toString("hex")
    const hashedpassword=hash(this.password,salt)

    this.password=hashedpassword
    this.salt=salt

    next()
})

const USER=mongoose.model('user',UserSchema)

module.exports=USER