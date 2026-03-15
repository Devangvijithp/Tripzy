import express from "express";
import User from "../models/User.js";
import Booking from "../models/Booking.js";

const router = express.Router();


// GET ALL USERS
router.get("/users", async (req,res)=>{

  const { includeDeleted } = req.query;

  const filter = includeDeleted === 'true' ? {} : { isDeleted: false };

  const users = await User.find(filter);

  res.json(users);

});

// ADMIN STATS: total bag secured (sum of amounts), total bookings, and system health
router.get('/stats', async (req, res) => {
  try {
    const totalAgg = await Booking.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: { $ifNull: ["$amount", 0] } },
          totalCount: { $sum: 1 },
          nonConfirmedCount: { $sum: { $cond: [{ $ne: ["$status", "Confirmed"] }, 1, 0] } }
        }
      }
    ]);

    const totalAmount = (totalAgg[0] && totalAgg[0].totalAmount) || 0;
    const totalCount = (totalAgg[0] && totalAgg[0].totalCount) || 0;
    const nonConfirmed = (totalAgg[0] && totalAgg[0].nonConfirmedCount) || 0;

    // systemHealth = 100 - percentage of non-confirmed bookings (rounded)
    const systemHealth = totalCount > 0 ? Math.max(0, 100 - Math.round((nonConfirmed / totalCount) * 100)) : 100;

    res.json({
      totalBagSecured: totalAmount,
      totalBookings: totalCount,
      nonConfirmedBookings: nonConfirmed,
      systemHealth
    });
  } catch (err) {
    console.error('Error fetching admin stats', err);
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// CREATE NEW ADMIN
router.post("/users", async (req,res)=>{

  console.log('Received body:', req.body);

  const {name,email,password, role} = req.body;

  const existingUser = await User.findOne({email});

  if(existingUser){
    return res.status(400).json({message:"User exists"});
  }

  const user = new User({name,email,password, role: role || "admin"});
  await user.save();
  console.log('Saved user role:', user.role);
  res.json({
    message:"User created",
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isDeleted: user.isDeleted
    }
  });
});

// RESTORE USER
router.put("/users/:id/restore", async (req,res)=>{

  const updatedUser = await User.findByIdAndUpdate(req.params.id, { isDeleted: false }, {new: true});

  if(!updatedUser){
    return res.status(404).json({message:"User not found"});
  }

  res.json({
    message:"User restored",
    user: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isDeleted: updatedUser.isDeleted
    }
  });
});

// UPDATE USER
router.put("/users/:id", async (req,res)=>{

  const {name,email,role} = req.body;

  const updatedUser = await User.findByIdAndUpdate(req.params.id, {name,email,role}, {new: true});

  if(!updatedUser){
    return res.status(404).json({message:"User not found"});
  }

  res.json({
    message:"User updated",
    user: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isDeleted: updatedUser.isDeleted
    }
  });
});

// DELETE USER (SOFT DELETE)
router.delete("/users/:id", async (req,res)=>{

  const user = await User.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json({
    message: "User deleted",
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isDeleted: user.isDeleted
    }
  });

});

export default router;