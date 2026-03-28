const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @route   POST /api/appointments
// @desc    Book an appointment
router.post('/', auth, async (req, res) => {
    const { doctor_id, appointment_date, time_slot } = req.body;
    const patient_id = req.user.id;

    try {
        // Prevent booking the same slot twice for the same patient
        const existingAppointment = await Appointment.findOne({
            patient_id,
            appointment_date,
            time_slot
        });

        if (existingAppointment) {
            return res.status(400).json({ msg: 'You have already booked this slot' });
        }

        const newAppointment = new Appointment({
            patient_id,
            doctor_id,
            appointment_date,
            time_slot
        });

        await newAppointment.save();
        res.json(newAppointment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/appointments/patient/:userId
// @desc    Get patient appointments
router.get('/patient/:userId', auth, async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient_id: req.params.userId })
            .populate('doctor_id', 'username email specialty hospital_name')
            .sort({ appointment_date: -1 });
        res.json(appointments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/appointments/doctor/:doctorId
// @desc    Get doctor appointments
router.get('/doctor/:doctorId', auth, async (req, res) => {
    try {
        const appointments = await Appointment.find({ doctor_id: req.params.doctorId })
            .populate('patient_id', 'username email age phone')
            .sort({ appointment_date: -1 });
        res.json(appointments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   PUT /api/appointments/:id/status
// @desc    Update appointment status (Accept/Reject/Mark as Completed)
router.put('/:id/status', async (req, res) => {
    const { status } = req.body;
    try {
        let appointment = await Appointment.findById(req.params.id);
        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        appointment.status = status;
        await appointment.save();
        res.json(appointment);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
