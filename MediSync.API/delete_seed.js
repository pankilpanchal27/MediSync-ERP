const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  
  // First, find all seeded orders
  const seeded = await client.query('SELECT "Id" FROM "RadiologyOrders" WHERE "OrderNumber" LIKE \'RAD-SEED-%\'');
  if (seeded.rows.length > 0) {
    const ids = seeded.rows.map(r => r.Id);
    // Delete scans
    await client.query('DELETE FROM "RadiologyOrderScans" WHERE "RadiologyOrderId" = ANY($1)', [ids]);
    // Delete orders
    await client.query('DELETE FROM "RadiologyOrders" WHERE "Id" = ANY($1)', [ids]);
    console.log(`Deleted ${ids.length} seeded orders.`);
  } else {
    console.log("No seeded orders found.");
  }
  
  await client.end();
}
run().catch(console.error);
