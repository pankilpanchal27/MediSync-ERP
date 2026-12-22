const { Client } = require('pg');

async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  
  await client.query("UPDATE \"RadiologyOrderScans\" SET \"ScanName\" = 'Genr. Conslt.' WHERE \"ScanName\" = 'General Consultation'");
  console.log("Updated ScanName to Genr. Conslt.");
  
  await client.end();
}
run().catch(console.error);
