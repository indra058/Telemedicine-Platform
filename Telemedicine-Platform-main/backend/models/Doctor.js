const mongoose = require('mongoose');

const bcrypt = require('bcryptjs');

const doctorSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    specialty: { type: String, required: true },
    experience: { type: Number, required: true },
    hospital_name: { type: String },
    phone_number: { type: String },
    timing_slots: [{ type: String }], // e.g., ["10:00 AM", "02:00 PM"]
    lastLogin: { type: Date }
}, { timestamps: true });

// Hash password before saving
doctorSchema.pre('save', async function() {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model('Doctor', doctorSchema);
