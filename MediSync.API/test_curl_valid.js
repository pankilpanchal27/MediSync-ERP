const { Client } = require('pg');
const http = require('http');

async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const patient = await client.query('SELECT "Id" FROM "Patients" LIMIT 1;');
  const doctor = await client.query('SELECT "Id" FROM "Doctors" LIMIT 1;');
  await client.end();
  
  if(patient.rows.length === 0) return console.log("No patients");
  
  const payload = JSON.stringify({
    patientId: patient.rows[0].Id,
    doctorId: doctor.rows.length > 0 ? doctor.rows[0].Id : null,
    notes: "Test Valid",
    scans: [{ scanName: "MRI", price: 100 }]
  });

  const req = http.request({
    hostname: 'localhost',
    port: 5226,
    path: '/api/nexcare/radiologyorders',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': payload.length }
  }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log("Response:", res.statusCode, data));
  });
  req.write(payload);
  req.end();
}
run().catch(console.error);
