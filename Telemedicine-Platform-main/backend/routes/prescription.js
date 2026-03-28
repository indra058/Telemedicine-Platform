const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');

// @route   POST /api/prescriptions
// @desc    Add a new prescription
router.post('/', async (req, res) => {
    const { appointment_id, doctor_id, patient_id, medicines } = req.body;
    try {
        const prescription = new Prescription({
            appointment_id,
            doctor_id,
            patient_id,
            medicines
        });
        await prescription.save();
        res.json(prescription);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET /api/prescriptions/patient/:patient_id
// @desc    Get all prescriptions for a patient
router.get('/patient/:patient_id', async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ patient_id: req.params.patient_id })
            .populate('doctor_id', 'username specialty hospital_name')
            .sort({ createdAt: -1 });
        res.json(prescriptions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
