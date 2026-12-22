const http = require('http');
const { Client } = require('pg');

async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const patient = await client.query('SELECT "Id" FROM "Patients" LIMIT 1;');
  const doctor = await client.query('SELECT "Id" FROM "Doctors" LIMIT 1;');
  await client.end();
  
  if(patient.rows.length === 0) return console.log("No patients");
  const pId = patient.rows[0].Id;
  const dId = doctor.rows[0].Id;

  const loginData = JSON.stringify({ email: 'admin@medisync.com', password: 'Password123!' });

  const req = http.request({
    hostname: 'localhost',
    port: 5226,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
  }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      const token = JSON.parse(data).data?.token;
      if (!token) return console.log("Login failed", data);
      
      const orderData = JSON.stringify({
        patientId: pId,
        doctorId: dId,
        notes: "Test",
        scans: [{ scanName: "X-Ray", scanType: "X-Ray", price: 100 }]
      });

      const rReq = http.request({
        hostname: 'localhost',
        port: 5226,
        path: '/api/nexcare/radiologyorders',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': orderData.length, 'Authorization': `Bearer ${token}` }
      }, (r2) => {
        let d2 = '';
        r2.on('data', chunk => d2 += chunk);
        r2.on('end', () => console.log("Order response code:", r2.statusCode, "body:", d2));
      });
      rReq.write(orderData);
      rReq.end();
    });
  });
  req.write(loginData);
  req.end();
}
run().catch(console.error);
