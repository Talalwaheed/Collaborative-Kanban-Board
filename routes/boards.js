const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const Board = require('../models/Board'); // Assuming you have a Board model
const User = require('../models/User');   // Assuming you have a User model

// --- EMAIL CONFIGURATION (NODEMAILER) ---
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

// 1. GET ALL BOARDS
router.get('/', async (req, res) => {
    try {
        const boards = await Board.find();
        res.json(boards);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch boards' });
    }
});

// 2. GET SINGLE BOARD
router.get('/:id', async (req, res) => {
    try {
        const board = await Board.findById(req.params.id);
        if (!board) return res.status(404).json({ message: 'Board not found' });
        res.json(board);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch board' });
    }
});

// 3. CREATE NEW BOARD
router.post('/', async (req, res) => {
    try {
        const { name, title } = req.body;
        const newBoard = new Board({
            name: name || title || 'New Board',
            title: name || title || 'New Board',
        });
        const savedBoard = await newBoard.save();
        res.status(201).json(savedBoard);
    } catch (err) {
        res.status(500).json({ message: 'Failed to create board' });
    }
});

// 4. INVITE USER & SEND REAL EMAIL (The Senior's Request!)
router.post('/:id/invite', async (req, res) => {
    try {
        const { email } = req.body;
        const boardId = req.params.id;

        // 1. Find the board to get its name
        const board = await Board.findById(boardId);
        if (!board) return res.status(404).json({ message: "Board not found" });

        // 2. Ensure the user exists in your database
        const targetUser = await User.findOne({ email });
        if (!targetUser) {
            return res.status(404).json({ message: "User does not exist in the database." });
        }

        // 3. Prepare the actual email content
        const mailOptions = {
            from: `"KanbanFlow Workspace" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `🚀 You've been invited to join a Kanban Board!`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h2 style="color: #7B68EE;">Welcome to KanbanFlow!</h2>
                    <p style="font-size: 16px; color: #333;">
                        Hello <strong>${targetUser.name || 'Team Member'}</strong>,
                    </p>
                    <p style="font-size: 16px; color: #333;">
                        You have been officially invited to collaborate on the board: <strong>${board.name || board.title}</strong>.
                    </p>
                    <p style="font-size: 16px; color: #333;">
                        Log in to your dashboard to view tasks, move cards, and collaborate in real-time with your team!
                    </p>
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="http://localhost:5173" style="background-color: #7B68EE; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
                            Open Workspace
                        </a>
                    </div>
                    <p style="font-size: 12px; color: #9a9a9a; margin-top: 40px; text-align: center;">
                        This is an automated message from your KanbanFlow app.
                    </p>
                </div>
            `
        };

        // 4. Send the email using the Nodemailer API!
        await transporter.sendMail(mailOptions);

        // 5. Tell the frontend it was a total success
        res.json({ message: "Invite sent successfully to their email!" });

    } catch (err) {
        console.error("Email Error:", err);
        res.status(500).json({ message: "Failed to send email invite", error: err.message });
    }
});

module.exports = router;