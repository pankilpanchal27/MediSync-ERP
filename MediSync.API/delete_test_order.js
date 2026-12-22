const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  
  // Find order
  const order = await client.query('SELECT "Id" FROM "RadiologyOrders" WHERE "OrderNumber" = \'RAD-20260912182234\'');
  if (order.rows.length > 0) {
    const id = order.rows[0].Id;
    await client.query('DELETE FROM "RadiologyOrderScans" WHERE "RadiologyOrderId" = $1', [id]);
    await client.query('DELETE FROM "RadiologyOrders" WHERE "Id" = $1', [id]);
    console.log("Deleted the test order RAD-20260912182234.");
  } else {
    console.log("Order not found.");
  }
  
  await client.end();
}
run().catch(console.error);
