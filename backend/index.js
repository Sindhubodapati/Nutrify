const express=require('express');
const mongoose=require('mongoose');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');

//  importing models
const userModel=require('./models/userModel');
const foodModel=require('./models/foodModel');
const trackingModel=require('./models/trackingModel');
const verifyToken=require('./verifyToken');

//connect to MongoDB
mongoose.connect('mongodb://localhost:27017/nutrify')
.then(()=>console.log('MongoDB connected'))
.catch(err=>console.log(err));

const app=express();
app.use(express.json());


//endpoint for user registration
app.post('/register',(req,res)=>{
    let user = req.body;
    
    bcrypt.genSalt(10,(err,salt)=>{
            if(!err)
            {
                bcrypt.hash(user.password,salt,async (err,hpass)=>{
                    if(!err)
                    {
                        user.password=hpass;
                        try
                        {
        let doc = await userModel.create(user);
        res.status(201).send({message:'User registered successfully'});
    }
    catch(err){
        res.status(500).send({message:'Error registering user',error:err});
    }
                    }
            })
            }
        })
});


//endpoint for user login
app.post('/login',async (req,res)=>{
    let userCred=req.body;
    try{
        const user=await userModel.findOne({email:userCred.email});
        if(user!==null)
        { 
            bcrypt.compare(userCred.password,user.password,(err,result)=>{
                if(result===true)
                {

                    const token=jwt.sign({email:userCred.email},"nutrifyapp",(err,token)=>{
                        if(!err){
                            res.status(200).send({message:'Login successful',token:token});
                        }
                    })
                }
                else{
                    res.status(403).send({message:'Invalid password'});
                }
        })
       }
         else{
            res.status(404).send({message:'User not found'});
         }
        }
    catch(err){
        res.status(500).send({message:'Error logging in',error:err});
    }
});


//endpoint to see all foods
app.get('/foods',verifyToken,async (req,res)=>{
    try{
        let foods=await foodModel.find();
        res.status(200).send(foods);
    }
    catch(err){
        res.status(500).send({message:'Error fetching foods',error:err});
    }
})


//endpoint to search food by name

app.get('/foods/:name',verifyToken,async (req,res)=>{

    try{
        let foods=await foodModel.find({name:{$regex:req.params.name,$options:'i'}});
        if(foods.length!==0){
        res.status(200).send(foods);
        }
        else{
            res.status(404).send({message:'Food Item Not found'});
        }
    }
    catch(err){
        res.status(500).send({message:'Error searching food',error:err});
    }
})



//endpoint to track a food

app.post('/track',verifyToken,async (req,res)=>{
    let trackData=req.body;
    try{
        let doc=await trackingModel.create(trackData);
        
        res.status(201).send({message:'Food Added'});
    } 
    catch(err){
        res.status(500).send({message:'Error tracking food',error:err});
    }
})

//endpoint to fetch all foods eaten by a person

app.get("/track/:userId/:date",async (req,res)=>{

    let userid = req.params.userId;
    let date = new Date(req.params.date);
    let strDate = date.getDate()+"/"+(date.getMonth()+1)+"/"+date.getFullYear();
    try
    {
        let foods = await trackingModel.find({userId:userid,eatenDate:strDate}).populate('userId').populate('foodId')
        res.send(foods);

    }
    catch(err)
    {
        console.log(err);
        res.status(500).send({message:"Some Problem in getting the food"})
    }


})



app.listen(8000,()=>console.log('Server running on port 8000'));