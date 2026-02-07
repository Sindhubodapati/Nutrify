const jwt=require('jsonwebtoken');

function verifyToken(req,res,next){
    let token=req.headers['authorization'];
    if(req.headers.authorization!==undefined){

        let token=req.headers.authorization.split(' ')[1];
        jwt.verify(token,'nutrifyapp',(err,data)=>{
            if(!err){
                next();
            }
            else{
                res.status(403).send({message:'Invalid token'});
            }
        })
    }
    else{
        res.send({message:'Authorization header missing'});
    }
}

module.exports=verifyToken;