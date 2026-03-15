import express from "express";
import User from "../models/User.js";

const router = express.Router();

router.post("/register", async (req,res)=>{

  const {name,email,password} = req.body;

  const existingUser = await User.findOne({email});

  if(existingUser){
    return res.status(400).json({message:"User exists"});
  }

  const user = new User({name,email,password});

  await user.save();

  res.json({message:"User registered"});
});

router.post("/login", async (req,res)=>{

  const {email,password} = req.body;

  const user = await User.findOne({email});

  if(!user){
    return res.status(400).json({message:"User not found"});
  }

  if(user.password !== password){
    return res.status(400).json({message:"Wrong password"});
  }

  res.json({
    message:"Login success",
    user:{
      id:user._id,
      name:user.name,
      email:user.email,
      role:user.role
    }
  });

});
export default router;