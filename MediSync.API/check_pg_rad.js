const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const res = await client.query('SELECT count(*) FROM "RadiologyOrders";');
  console.log("Count:", res.rows[0].count);
  
  const all = await client.query('SELECT * FROM "RadiologyOrders";');
  console.log("Rows:", all.rows.length);
  await client.end();
}
run().catch(console.error);
