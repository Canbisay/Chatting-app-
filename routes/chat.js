import User from "../models/user.js";
import express from "express";

const chatroute = express.Router();

chatroute.get('/search', async (req, res) => {
    const users = await User.find({
        name: { $regex: '^' + req.query.q, $options: 'i' }
    }).select('_id name');

    res.json(users);
});

export default chatroute;