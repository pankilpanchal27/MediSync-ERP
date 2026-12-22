const { Client } = require('pg');
async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();
  
  const dr = await client.query('SELECT * FROM "Doctors" WHERE "FirstName" ILIKE \'%parag%\' OR "LastName" ILIKE \'%patel%\'');
  console.log(dr.rows);
  
  await client.end();
}
run().catch(console.error);
