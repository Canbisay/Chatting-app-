import User from "../models/user.js";
import express from "express";

const chatroute = express.Router();

chatroute.get('/search', async (req, res) => {
    const users = await User.find({
        name: { $regex: '^' + req.query.q, $options: 'i' }
    }).select('_id name');

    res.json(users);
});

chatroute.post('/addfriends', async (req, res) => {
    await User.updateOne(
  { name : req.user.name  },
  { $addToSet: { friends: req.body.friends } }
);
res.send("freind added");
});

chatroute.get('/friends',  async (req, res) => {
  try {
    const user = await User.findOne(
      { name: req.user.name }, 
      { friends: 1, _id: 0 } 
    );

    if (!user) return res.json([]);

    res.json(user.friends);    
  } catch (err) {
    res.status(500).json({ error: 'Failed to load friends' });
  }
});

chatroute.get('/:name' , async(req , res)=>{
    res.render("convo" , { sendername : req.user.name , recievername: req.params.name });
})

export default chatroute;