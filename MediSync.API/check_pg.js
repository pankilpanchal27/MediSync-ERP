const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const labOrders = await client.query('SELECT count(*) FROM "LabOrders";');
  console.log("Lab orders:", labOrders.rows[0].count);
  await client.end();
}
run().catch(console.error);
