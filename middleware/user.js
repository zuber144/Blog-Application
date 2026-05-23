const {setUser,getUser}=require('../service/user')
const USER=require('../models/user')
async function AuthforEjs(req,res,next) {
    const token=req.cookies?.token
    const user=getUser(token)
    req.user=user
    res.locals.user = req.user
    
     next()
}
function CheckAuthentication(req,res,next) {
    const token=req.cookies?.token
    const user=getUser(token)
    if(!user)return res.status(404).render("login")
    req.user=user
     next() 
}

module.exports={CheckAuthentication,AuthforEjs}