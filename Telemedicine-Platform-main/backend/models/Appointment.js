const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    appointment_date: { type: Date, required: true },
    time_slot: { type: String, required: true },
    issue: { type: String },
    status: { type: String, default: 'Booked' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
