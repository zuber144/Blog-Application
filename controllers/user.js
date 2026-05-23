const USER=require('../models/user')
const {setUser,getUser}=require('../service/user')
const hash=require('../service/hashPassword')
async function Signup(req,res) {
   const body=req.body
   console.log(body);
   
    const user=await USER.create({
        fullname:body.fullname,
        email:body.email,
        password:body.password
    })
    res.render('login')
}

async function Login(req,res) {
    const {email,password}=req.body

    const user=await USER.findOne({email:email})
    if(!user) return res.status(404).end("User not found")
        
    const hashedpassword=hash(password,user.salt)
    if(hashedpassword!==user.password)return res.end("Incorrect Password")
    
    const token=setUser(user)
    res.cookie("token",token).redirect('/')
}
module.exports={Signup,Login}