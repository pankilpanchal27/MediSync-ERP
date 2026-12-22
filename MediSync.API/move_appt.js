const { Client } = require('pg');

async function run() {
  const client = new Client({ connectionString: "postgresql://postgres:0203@localhost:5432/medisync_db" });
  await client.connect();

  // Find Krish Vora's Radiology Order for Genr. Conslt.
  const radQuery = `
    SELECT ro."Id" AS "OrderId", ros."Id" AS "ScanId", ro."PatientId", ro."OrderDate", ro."Notes"
    FROM "RadiologyOrders" ro
    JOIN "RadiologyOrderScans" ros ON ro."Id" = ros."RadiologyOrderId"
    WHERE ros."ScanName" = 'Genr. Conslt.'
  `;
  const radResult = await client.query(radQuery);
  
  if (radResult.rows.length === 0) {
    console.log("No such radiology order found.");
  } else {
    const order = radResult.rows[0];
    
    // Find a doctor (e.g. General Medicine or any doctor)
    const docRes = await client.query('SELECT "Id" FROM "Doctors" LIMIT 1');
    const doctorId = docRes.rows.length > 0 ? docRes.rows[0].Id : null;

    // Generate Token Number
    const countRes = await client.query('SELECT count(*) FROM "Appointments"');
    const count = parseInt(countRes.rows[0].count) + 1;
    const token = 'TKN' + count.toString().padStart(3, '0');

    // Insert into Appointments
    const apptQuery = `
      INSERT INTO "Appointments" 
      ("Id", "PatientId", "DoctorId", "AppointmentDateTime", "Status", "Type", "Reason", "Notes", "TokenNumber", "ConsultationFee", "IsPaid", "DurationMinutes", "CreatedAt", "UpdatedAt", "IsDeleted") 
      VALUES (gen_random_uuid(), $1, $2, $3, 0, 'General Consultation', $4, '', $5, 500, false, 30, NOW(), NOW(), false)
    `;
    await client.query(apptQuery, [order.PatientId, doctorId, order.OrderDate, order.Notes, token]);
    
    // Delete Radiology Order
    await client.query('DELETE FROM "RadiologyOrderScans" WHERE "RadiologyOrderId" = $1', [order.OrderId]);
    await client.query('DELETE FROM "RadiologyOrders" WHERE "Id" = $1', [order.OrderId]);
    
    console.log("Moved Genr. Conslt. to Appointments and deleted from RadiologyOrders.");
  }

  await client.end();
}
run().catch(console.error);
