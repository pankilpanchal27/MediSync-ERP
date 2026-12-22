const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const res = await client.query('SELECT "Id", "FirstName", "LastName" FROM "Patients"');
  console.log(res.rows.map(r => `${r.FirstName} ${r.LastName}`).join(', '));
  await client.end();
}
run().catch(console.error);
