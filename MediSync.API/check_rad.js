const { MongoClient } = require('mongodb');
async function run() {
  const client = new MongoClient("mongodb://localhost:27017");
  await client.connect();
  const db = client.db("MediSyncDB");
  const orders = await db.collection("RadiologyOrders").find({}).toArray();
  console.log(JSON.stringify(orders, null, 2));
  await client.close();
}
run().catch(console.error);
