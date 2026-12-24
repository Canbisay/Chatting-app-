import User from "../models/user.js";
import express from "express";

const chatroute = express.Router();

chatroute.get('/search', async (req, res) => {
    const users = await User.find({
        name: { $regex: '^' + req.query.q, $options: 'i' }
    }).select('_id name');

    res.json(users);
});
chatroute.get('/:name' , async(req , res)=>{
    res.render("convo" , { sendername : req.user.name , recievername: req.params.name });
})

export default chatroute;