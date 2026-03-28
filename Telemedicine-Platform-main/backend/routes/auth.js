const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// @route   POST /api/auth/register
// @desc    Register Patient or Doctor
router.post('/register', async (req, res) => {
    console.log('--- REGISTER REQUEST ---', req.body);
    const { username, password, role, specialty, experience, hospital_name, phone_number, timing_slots } = req.body;
    const email = req.body.email ? req.body.email.toLowerCase() : '';

    try {
        // Check if user exists in either collection
        const existingPatient = await Patient.findOne({ email });
        const existingDoctor = await Doctor.findOne({ email });
        if (existingPatient || existingDoctor) {
            console.log('Registration Error: User already exists');
            return res.status(400).json({ msg: 'User already exists' });
        }

        let user;
        if (role === 'Doctor') {
            user = new Doctor({
                username, email, password, specialty, experience, hospital_name, phone_number,
                timing_slots: timing_slots || ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"]
            });
        } else {
            user = new Patient({ username, email, password });
        }
        
        console.log('Saving user to DB...');
        await user.save();
        console.log('User saved successfully.');

        const payload = { user: { id: user._id, role: role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) {
                console.error('JWT Error:', err.stack);
                return res.status(500).json({ msg: 'JWT Error: ' + err.message });
            }
            console.log('Token generated.');
            res.json({ token, user: { id: user._id, username, email, role } });
        });
    } catch (err) {
        console.error('Registration Error Stack:', err.stack);
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

// @route   POST /api/auth/login
// @desc    Authenticate Patient or Doctor
router.post('/login', async (req, res) => {
    const email = req.body.email ? req.body.email.toLowerCase() : '';
    const { password } = req.body;

    try {
        // Search both collections
        let user = await Patient.findOne({ email });
        let role = 'Patient';
        
        if (!user) {
            user = await Doctor.findOne({ email });
            role = 'Doctor';
        }

        if (!user) {
            console.log(`Login Error: Invalid credentials (user not found for email: ${email})`);
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        console.log('Verifying password...');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log(`Login Error: Invalid credentials (password mismatch for user: ${email})`);
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        user.lastLogin = new Date();
        await user.save();

        const payload = { user: { id: user._id, role: role } };
        console.log('Signing token for:', role);
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) {
                console.error('JWT Error:', err.stack);
                return res.status(500).json({ msg: 'JWT Error: ' + err.message });
            }
            console.log('Login successful.');
            res.json({ 
                token, 
                user: { 
                    id: user._id, 
                    username: user.username, 
                    email: user.email, 
                    role: role,
                    age: user.age,
                    phone: user.phone || user.phone_number
                } 
            });
        });
    } catch (err) {
        console.error('Login Error Stack:', err.stack);
        res.status(500).json({ msg: 'Server error: ' + err.message });
    }
});

// @route   PUT /api/auth/profile
// @desc    Update profile (Patient only for now, as doctors have complex registration)
router.put('/profile', async (req, res) => {
    const { username, age, phone, id } = req.body;
    try {
        const patient = await Patient.findById(id);
        if (!patient) return res.status(404).json({ msg: 'Patient not found' });

        if (username) patient.username = username;
        if (age) patient.age = age;
        if (phone) patient.phone = phone;

        await patient.save();
        res.json({ id: patient._id, username: patient.username, email: patient.email, role: 'Patient', age: patient.age, phone: patient.phone });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});


module.exports = router;
