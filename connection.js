const mongoose=require('mongoose')

function connectMongo(url) {
    mongoose.set('debug', true)
    mongoose.connect(url)
    .then(()=>console.log("Mongodb Connected Successfully"))
    .catch(err=>console.log(err))
}

module.exports=connectMongo