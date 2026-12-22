const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  const res = await client.query('SELECT "OrderDate" FROM "LabOrders" ORDER BY "OrderDate" DESC LIMIT 1;');
  console.log("Latest Lab Order Date:", res.rows[0]?.OrderDate);
  await client.end();
}
run().catch(console.error);
