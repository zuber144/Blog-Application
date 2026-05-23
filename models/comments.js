const mongoose=require('mongoose')

const CommentSchema=new mongoose.Schema({
    body:{
        type:String
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user'
    },
    createdForBlog:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'blog'
    }
},{timestamps:true})

const COMMENT=mongoose.model('comment',CommentSchema)

module.exports=COMMENT