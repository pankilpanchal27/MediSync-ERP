const { Client } = require('pg');

const data = [
  { name: "Kavya Desai", scan: "X-ray", date: "2026-09-12 14:00:00", notes: "Persistent right knee pain and stiffness" },
  { name: "Arjun Desai", scan: "MRI", date: "2026-09-12 15:30:00", notes: "Evaluation of persistent joint discomfort" },
  { name: "Meera Shah", scan: "X-ray", date: "2026-09-13 09:00:00", notes: "Assessment of chronic knee pain and osteoarthritis" },
  { name: "Harsh Trivedi", scan: "CT Scan", date: "2026-09-13 11:00:00", notes: "Evaluation of exertional symptoms and cardiac risk" },
  { name: "Krish Vora", scan: "General Consultation", date: "2026-09-13 13:30:00", notes: "Recurrent cough and occasional wheezing" },
  { name: "Myra Shah", scan: "X-ray", date: "2026-09-14 10:00:00", notes: "Evaluation of recurrent respiratory symptoms" },
  { name: "Rohan Mehta", scan: "Ultrasound", date: "2026-09-14 12:00:00", notes: "General abdominal assessment during diabetes follow-up" },
  { name: "Nandini Patel", scan: "Ultrasound", date: "2026-09-15 09:30:00", notes: "Evaluation related to hypothyroidism follow-up" },
  { name: "Aisha Vora", scan: "Ultrasound", date: "2026-09-15 14:30:00", notes: "Abdominal assessment during diabetes review" },
  { name: "Samar Patel", scan: "CT Scan", date: "2026-09-16 16:00:00", notes: "Further evaluation of persistent dizziness and cardiovascular risk" }
];

async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();

  const patientsRes = await client.query('SELECT "Id", "FirstName", "LastName" FROM "Patients"');
  const patientMap = {};
  patientsRes.rows.forEach(r => {
    patientMap[`${r.FirstName} ${r.LastName}`] = r.Id;
  });

  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const patientId = patientMap[item.name];
    if (!patientId) {
      console.log(`Patient ${item.name} not found!`);
      continue;
    }

    const orderNumber = "RAD-202609" + Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    
    // Status can be 0 (Ordered) or 1 (ScanCompleted) etc. Let's just make them 0 (Ordered)
    const status = 0; 
    const price = Math.floor(Math.random() * 300) + 200;

    const orderQuery = `
      INSERT INTO "RadiologyOrders" 
      ("Id", "OrderNumber", "PatientId", "DoctorId", "OrderDate", "Status", "Notes", "TotalFee", "IsPaid", "CreatedAt", "UpdatedAt", "IsDeleted") 
      VALUES (gen_random_uuid(), $1, $2, NULL, $3, $4, $5, $6, false, NOW(), NOW(), false)
      RETURNING "Id";
    `;
    const orderRes = await client.query(orderQuery, [orderNumber, patientId, item.date, status, item.notes, price]);
    const orderId = orderRes.rows[0].Id;

    const scanQuery = `
      INSERT INTO "RadiologyOrderScans"
      ("Id", "RadiologyOrderId", "ScanName", "ScanType", "Price", "CreatedAt", "UpdatedAt", "IsDeleted")
      VALUES (gen_random_uuid(), $1, $2, 'Routine', $3, NOW(), NOW(), false);
    `;
    await client.query(scanQuery, [orderId, item.scan, price]);
  }

  console.log("Successfully inserted final conform data.");
  await client.end();
}
run().catch(console.error);
