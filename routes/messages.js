var express = require('express');
var router = express.Router();
let { checkLogin } = require('../utils/authHandler');
let messageSchema = require('../schemas/messages');
let mongoose = require('mongoose');

let multer = require('multer');
let path = require('path');

let storageSetting = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        let ext = path.extname(file.originalname);
        let name = Date.now() + "-" + Math.round(Math.random() * 2000000000) + ext;
        cb(null, name);
    }
});
let uploadFile = multer({ storage: storageSetting });

router.get('/', checkLogin, async function (req, res, next) {
    let currentUserID = req.user._id;
    try {
        let messages = await messageSchema.aggregate([
            {
                $match: {
                    $or: [
                        { from: currentUserID },
                        { to: currentUserID }
                    ]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["$from", currentUserID] },
                            "$to",
                            "$from"
                        ]
                    },
                    latestMessage: { $first: "$$ROOT" }
                }
            },
            {
                $replaceRoot: { newRoot: "$latestMessage" }
            },
            {
                $sort: { createdAt: -1 }
            }
        ]);
        
        await messageSchema.populate(messages, { path: 'from to' });

        res.send(messages);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

router.get('/:userID', checkLogin, async function (req, res, next) {
    let { userID } = req.params;
    let currentUserID = req.user._id;

    try {
        let convertUserID;
        try {
            convertUserID = new mongoose.Types.ObjectId(userID);
        } catch (error) {
            return res.status(400).send({ message: "Invalid userID format" });
        }

        let messages = await messageSchema.find({
            $or: [
                { from: currentUserID, to: convertUserID },
                { from: convertUserID, to: currentUserID }
            ]
        }).sort({ createdAt: 1 }).populate('from to');
        res.send(messages);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});

router.post('/', checkLogin, uploadFile.single('file'), async function(req, res, next) {
    let { to, text } = req.body;
    let from = req.user._id;
    let type = 'text';
    let messageText = text;

    if (req.file) {
        type = 'file';
        messageText = req.file.path.replace(/\\/g, '/');
    }

    if (!to || !messageText) {
        return res.status(400).send({ message: "to and text or file are required" });
    }

    let newMessage = new messageSchema({
        from: from,
        to: to,
        messageContent: {
            type: type,
            text: messageText
        }
    });

    try {
        await newMessage.save();
        res.send(newMessage);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

module.exports = router;
