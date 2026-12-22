const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const res = await client.query('SELECT count(*) FROM "LabOrders";');
  console.log("Lab Count:", res.rows[0].count);
  await client.end();
}
run().catch(console.error);
