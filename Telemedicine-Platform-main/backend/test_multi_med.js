const BASE_URL = 'http://localhost:5000/api';

async function testMultiMedicine() {
    try {
        console.log('--- Testing Multi-Medicine Prescription (Fetch) ---');

        // 1. Register a Doctor
        const doctorRegRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'Fetch Doctor Multi',
                email: `dr_fetch_${Date.now()}@test.com`,
                password: '123',
                role: 'Doctor',
                specialty: 'Testing',
                experience: '5',
                hospital_name: 'Test Hospital',
                phone_number: '1234567890'
            })
        });
        const doctorReg = await doctorRegRes.json();
        const doctorToken = doctorReg.token;
        const doctorId = doctorReg.user.id;
        console.log('Doctor registered:', doctorId);

        // 2. Register a Patient
        const patientRegRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'Fetch Patient Multi',
                email: `pat_fetch_${Date.now()}@test.com`,
                password: '123',
                role: 'Patient',
                age: '25',
                gender: 'Male',
                phone: '0987654321'
            })
        });
        const patientReg = await patientRegRes.json();
        const patientToken = patientReg.token;
        const patientId = patientReg.user.id;
        console.log('Patient registered:', patientId);

        // 3. Book an Appointment
        const appointmentRes = await fetch(`${BASE_URL}/appointments`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'x-auth-token': patientToken 
            },
            body: JSON.stringify({
                doctor_id: doctorId,
                appointment_date: new Date().toISOString(),
                time_slot: '10:00 AM'
            })
        });
        const appointment = await appointmentRes.json();
        const appointmentId = appointment._id;
        console.log('Appointment booked:', appointmentId);

        // 4. Accept Appointment (Doctor)
        await fetch(`${BASE_URL}/appointments/${appointmentId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Accepted' })
        });
        console.log('Appointment accepted by doctor');

        // 5. Create Prescription with 2 medicines
        const prescriptionRes = await fetch(`${BASE_URL}/prescriptions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                appointment_id: appointmentId,
                patient_id: patientId,
                doctor_id: doctorId,
                medicines: [
                    { name: 'Med A', dosage: '1-0-1', duration: '5' },
                    { name: 'Med B', dosage: '0-1-0', duration: '3' }
                ]
            })
        });
        const prescription = await prescriptionRes.json();
        console.log('Prescription created with 2 medicines');

        // 6. Verify Prescription for Patient
        const patientPrescriptionsRes = await fetch(`${BASE_URL}/prescriptions/patient/${patientId}`);
        const patientPrescriptions = await patientPrescriptionsRes.json();
        const savedPrescription = patientPrescriptions[0];
        
        console.log('Verifying saved prescription:');
        console.log(`Medicines count: ${savedPrescription.medicines.length}`);
        
        if (savedPrescription.medicines.length === 2) {
            console.log('SUCCESS: Multi-medicine prescription verified!');
        } else {
            console.log('FAILURE: Expected 2 medicines, found ' + savedPrescription.medicines.length);
        }

    } catch (err) {
        console.error('Test failed:', err.message);
    }
}

testMultiMedicine();
