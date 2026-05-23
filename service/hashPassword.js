const crypto=require('crypto')

function hash(password,salt) {
    return crypto.createHmac("sha256",salt)
    .update(password)
    .digest("hex")
}

module.exports=hash