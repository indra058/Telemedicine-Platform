const mongoose = require('mongoose');
require('dotenv').config(); // Assumes running from backend root

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/suvacare';

async function migrate() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');
        const patientsCollection = db.collection('patients');
        const doctorsCollection = db.collection('doctors');

        const users = await usersCollection.find({}).toArray();
        console.log(`Found ${users.length} users in legacy collection.`);

        let patientCount = 0;
        let doctorCount = 0;

        for (const user of users) {
             // Basic fields common to both
             const baseUser = {
                 username: user.username,
                 email: user.email ? user.email.toLowerCase() : '',
                 password: user.password, // Preserve hashed password
                 lastLogin: user.lastLogin,
                 createdAt: user.createdAt || new Date(),
                 updatedAt: user.updatedAt || new Date()
             };

             if (user.role === 'Doctor') {
                 await doctorsCollection.updateOne(
                     { email: baseUser.email },
                     { $set: { 
                         ...baseUser,
                         specialty: user.specialty || 'General',
                         experience: user.experience || 0,
                         hospital_name: user.hospital_name || '',
                         phone_number: user.phone_number || user.phone || '',
                         timing_slots: user.timing_slots || ["10:00 AM", "02:00 PM", "06:00 PM"]
                      } },
                     { upsert: true }
                 );
                 doctorCount++;
             } else {
                 // Assume Patient by default or if role is Patient
                 await patientsCollection.updateOne(
                     { email: baseUser.email },
                     { $set: { 
                         ...baseUser,
                         age: user.age,
                         phone: user.phone || user.phone_number || ''
                      } },
                     { upsert: true }
                 );
                 patientCount++;
             }
        }

        console.log(`Migration complete!`);
        console.log(`Migrated ${patientCount} Patients`);
        console.log(`Migrated ${doctorCount} Doctors`);

        process.exit(0);
    } catch (err) {
        console.error('Migration error:', err);
        process.exit(1);
    }
}

migrate();
