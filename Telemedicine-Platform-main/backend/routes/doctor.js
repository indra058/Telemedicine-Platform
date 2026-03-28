const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');

// @route   GET /api/doctors
// @desc    Get all doctors (with optional specialty filter)
router.get('/', async (req, res) => {
    const { specialty } = req.query;
    let query = {};
    if (specialty) {
        query.specialty = { $regex: specialty, $options: 'i' };
    }

    try {
        const doctors = await Doctor.find(query);
        res.json(doctors);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/doctors/:id
// @desc    Get doctor by ID
router.get('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ msg: 'Doctor not found' });
        res.json(doctor);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/doctors/dashboard/stats/:id
// @desc    Get doctor dashboard statistics
router.get('/dashboard/stats/:id', async (req, res) => {
    const Appointment = require('../models/Appointment');
    try {
        const doctor_id = req.params.id;
        const totalPatients = await Appointment.distinct('patient_id', { doctor_id }).countDocuments();
        const todaysAppointments = await Appointment.countDocuments({ 
            doctor_id, 
            appointment_date: { $gte: new Date().setHours(0,0,0,0), $lt: new Date().setHours(23,59,59,999) } 
        });
        const pendingPatients = await Appointment.countDocuments({ doctor_id, status: 'Booked' });
        const completedConsultations = await Appointment.countDocuments({ doctor_id, status: 'Completed' });

        res.json({
            totalPatients,
            todaysAppointments,
            pendingPatients,
            completedConsultations
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
