const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/suvacare';

async function cleanup() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const doctorsCollection = db.collection('doctors');

        // Find doctors with missing or undefined username
        const doctors = await doctorsCollection.find({ 
            $or: [
                { username: { $exists: false } },
                { username: null },
                { username: 'undefined' },
                { username: '' }
            ]
        }).toArray();

        console.log(`Found ${doctors.length} doctors with invalid usernames.`);

        for (const doc of doctors) {
            const fallbackName = doc.email ? doc.email.split('@')[0] : 'Unknown';
            console.log(`Updating doctor ${doc._id} (email: ${doc.email}) to username: ${fallbackName}`);
            await doctorsCollection.updateOne(
                { _id: doc._id },
                { $set: { username: fallbackName } }
            );
        }

        console.log('Cleanup complete!');
        process.exit(0);
    } catch (err) {
        console.error('Cleanup error:', err);
        process.exit(1);
    }
}

cleanup();
