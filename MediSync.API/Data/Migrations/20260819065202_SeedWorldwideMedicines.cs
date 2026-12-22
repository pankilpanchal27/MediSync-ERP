using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace MediSync.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedWorldwideMedicines : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Medicines",
                columns: new[] { "Id", "Category", "CreatedAt", "Description", "GenericName", "GstRate", "HsnCode", "IsActive", "IsDeleted", "Manufacturer", "Name", "Unit", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("00000000-0000-0000-0000-000000000001"), "Analgesic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Paracetamol", 12m, "30049099", true, false, "GSK", "Paracetamol 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000002"), "Analgesic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Paracetamol", 12m, "30049099", true, false, "GSK", "Paracetamol 650mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000003"), "Analgesic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Paracetamol", 12m, "30049099", true, false, "GSK", "Paracetamol 250mg Syrup", "Bottle", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000004"), "Analgesic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Paracetamol", 12m, "30049099", true, false, "GSK", "Paracetamol IV 1000mg", "Vial", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000005"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amoxicillin", 12m, "30041010", true, false, "Pfizer", "Amoxicillin 250mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000006"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amoxicillin", 12m, "30041010", true, false, "Pfizer", "Amoxicillin 500mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000007"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amoxicillin, Clavulanate", 12m, "30041010", true, false, "Sun Pharma", "Amoxicillin + Clavulanate 625mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000008"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amoxicillin, Clavulanate", 12m, "30041010", true, false, "Sun Pharma", "Amoxicillin + Clavulanate 1.2g IV", "Vial", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000009"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Phenoxymethylpenicillin", 12m, "30041010", true, false, "Pfizer", "Penicillin V 250mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000010"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ibuprofen", 12m, "30049099", true, false, "Cipla", "Ibuprofen 200mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000011"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ibuprofen", 12m, "30049099", true, false, "Cipla", "Ibuprofen 400mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000012"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Diclofenac", 12m, "30049099", true, false, "Novartis", "Diclofenac 50mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000013"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Diclofenac", 12m, "30049099", true, false, "Novartis", "Diclofenac Gel 1%", "Tube", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000014"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Naproxen", 12m, "30049099", true, false, "Bayer", "Naproxen 250mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000015"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Naproxen", 12m, "30049099", true, false, "Bayer", "Naproxen 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000016"), "NSAID", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Celecoxib", 12m, "30049099", true, false, "Pfizer", "Celecoxib 200mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000017"), "PPI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Omeprazole", 12m, "30049039", true, false, "Dr. Reddy's", "Omeprazole 20mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000018"), "PPI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Omeprazole", 12m, "30049039", true, false, "Dr. Reddy's", "Omeprazole 40mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000019"), "PPI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Pantoprazole", 12m, "30049039", true, false, "Aristo", "Pantoprazole 40mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000020"), "PPI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Pantoprazole", 12m, "30049039", true, false, "Aristo", "Pantoprazole 40mg IV", "Vial", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000021"), "PPI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Esomeprazole", 12m, "30049039", true, false, "AstraZeneca", "Esomeprazole 40mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000022"), "H2 Blocker", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ranitidine", 12m, "30049039", true, false, "GSK", "Ranitidine 150mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000023"), "Antiemetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ondansetron", 12m, "30049099", true, false, "Cipla", "Ondansetron 4mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000024"), "Antiemetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ondansetron", 12m, "30049099", true, false, "Cipla", "Ondansetron 2mg/ml Injection", "Ampoule", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000025"), "Anti-diabetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Metformin", 12m, "30049099", true, false, "Abbott", "Metformin 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000026"), "Anti-diabetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Metformin", 12m, "30049099", true, false, "Abbott", "Metformin 1000mg SR", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000027"), "Anti-diabetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Glimepiride", 12m, "30049099", true, false, "Sanofi", "Glimepiride 1mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000028"), "Anti-diabetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Glimepiride", 12m, "30049099", true, false, "Sanofi", "Glimepiride 2mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000029"), "Anti-diabetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Insulin Glargine", 5m, "30043110", true, false, "Novo Nordisk", "Insulin Glargine 100IU/ml", "Pen", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000030"), "Anti-diabetic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Insulin Human", 5m, "30043110", true, false, "Novo Nordisk", "Insulin Human Rapid 40IU/ml", "Vial", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000031"), "Anti-hypertensive", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amlodipine", 12m, "30049099", true, false, "Mankind", "Amlodipine 5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000032"), "Anti-hypertensive", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amlodipine", 12m, "30049099", true, false, "Mankind", "Amlodipine 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000033"), "Anti-hypertensive", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Losartan", 12m, "30049099", true, false, "Sun Pharma", "Losartan 50mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000034"), "Anti-hypertensive", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Telmisartan", 12m, "30049099", true, false, "Glenmark", "Telmisartan 40mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000035"), "Beta Blocker", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Metoprolol", 12m, "30049099", true, false, "AstraZeneca", "Metoprolol 25mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000036"), "Beta Blocker", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Metoprolol", 12m, "30049099", true, false, "AstraZeneca", "Metoprolol 50mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000037"), "Statin", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Atorvastatin", 12m, "30049099", true, false, "Torrent", "Atorvastatin 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000038"), "Statin", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Atorvastatin", 12m, "30049099", true, false, "Torrent", "Atorvastatin 20mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000039"), "Statin", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Rosuvastatin", 12m, "30049099", true, false, "Sun Pharma", "Rosuvastatin 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000040"), "Antiplatelet", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Aspirin", 12m, "30049099", true, false, "Bayer", "Aspirin 75mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000041"), "Antiplatelet", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Clopidogrel", 12m, "30049099", true, false, "Sanofi", "Clopidogrel 75mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000042"), "Anticoagulant", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Warfarin", 12m, "30049099", true, false, "Bristol-Myers", "Warfarin 5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000043"), "Antihistamine", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Cetirizine", 12m, "30049099", true, false, "Cipla", "Cetirizine 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000044"), "Antihistamine", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Levocetirizine", 12m, "30049099", true, false, "Sun Pharma", "Levocetirizine 5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000045"), "Leukotriene Inhibitor", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Montelukast", 12m, "30049099", true, false, "Cipla", "Montelukast 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000046"), "Bronchodilator", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Salbutamol", 12m, "30049099", true, false, "GSK", "Salbutamol Inhaler 100mcg", "Inhaler", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000047"), "Corticosteroid", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Budesonide, Formoterol", 12m, "30049099", true, false, "AstraZeneca", "Budesonide + Formoterol Inhaler", "Inhaler", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000048"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Azithromycin", 12m, "30041010", true, false, "Pfizer", "Azithromycin 250mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000049"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Azithromycin", 12m, "30041010", true, false, "Pfizer", "Azithromycin 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000050"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ciprofloxacin", 12m, "30041010", true, false, "Bayer", "Ciprofloxacin 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000051"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ceftriaxone", 12m, "30041010", true, false, "Aristo", "Ceftriaxone 1g Injection", "Vial", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000052"), "Antibiotic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Doxycycline", 12m, "30041010", true, false, "Pfizer", "Doxycycline 100mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000053"), "Antiviral", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Acyclovir", 12m, "30049099", true, false, "GSK", "Acyclovir 400mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000054"), "Antiviral", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Oseltamivir", 12m, "30049099", true, false, "Roche", "Oseltamivir 75mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000055"), "SSRI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Sertraline", 12m, "30049099", true, false, "Pfizer", "Sertraline 50mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000056"), "SSRI", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Escitalopram", 12m, "30049099", true, false, "Lundbeck", "Escitalopram 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000057"), "TCA", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Amitriptyline", 12m, "30049099", true, false, "Sun Pharma", "Amitriptyline 25mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000058"), "Benzodiazepine", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Alprazolam", 12m, "30049099", true, false, "Pfizer", "Alprazolam 0.25mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000059"), "Benzodiazepine", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Alprazolam", 12m, "30049099", true, false, "Pfizer", "Alprazolam 0.5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000060"), "Benzodiazepine", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Clonazepam", 12m, "30049099", true, false, "Roche", "Clonazepam 0.5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000061"), "Anticonvulsant", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Levetiracetam", 12m, "30049099", true, false, "UCB", "Levetiracetam 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000062"), "Anticonvulsant", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Gabapentin", 12m, "30049099", true, false, "Pfizer", "Gabapentin 300mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000063"), "Supplement", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ascorbic Acid", 18m, "29362700", true, false, "Abbott", "Vitamin C 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000064"), "Supplement", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Cholecalciferol", 18m, "29362700", true, false, "Sun Pharma", "Vitamin D3 60000 IU", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000065"), "Supplement", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Multivitamins", 18m, "29362700", true, false, "GSK", "Multivitamin & Mineral", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000066"), "Supplement", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Calcium Carbonate", 18m, "29362700", true, false, "Novartis", "Calcium Sandoz 500mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000067"), "Supplement", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Folic Acid", 18m, "29362700", true, false, "Pfizer", "Folic Acid 5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000068"), "Supplement", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Iron", 12m, "29362700", true, false, "Vifor", "Iron Sucrose Injection", "Ampoule", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000069"), "Corticosteroid", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Prednisolone", 12m, "30049099", true, false, "Pfizer", "Prednisolone 5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000070"), "Corticosteroid", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Prednisolone", 12m, "30049099", true, false, "Pfizer", "Prednisolone 10mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000071"), "Corticosteroid", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Dexamethasone", 12m, "30049099", true, false, "Zydus", "Dexamethasone 0.5mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000072"), "Corticosteroid", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Dexamethasone", 12m, "30049099", true, false, "Zydus", "Dexamethasone 4mg/ml Injection", "Ampoule", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000073"), "Thyroid Hormone", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Levothyroxine", 12m, "30043919", true, false, "Abbott", "Levothyroxine 50mcg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000074"), "Thyroid Hormone", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Levothyroxine", 12m, "30043919", true, false, "Abbott", "Levothyroxine 100mcg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000075"), "Antidiarrheal", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Loperamide", 12m, "30049099", true, false, "J&J", "Loperamide 2mg", "Cap", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000076"), "Laxative", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Lactulose", 12m, "30049099", true, false, "Abbott", "Lactulose 10g/15ml Solution", "Bottle", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000077"), "Antifungal", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Fluconazole", 12m, "30049099", true, false, "Pfizer", "Fluconazole 150mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000078"), "Antifungal", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Clotrimazole", 12m, "30049099", true, false, "Bayer", "Clotrimazole 1% Cream", "Tube", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000079"), "Antiparasitic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Permethrin", 12m, "30049099", true, false, "Galderma", "Permethrin 5% Lotion", "Bottle", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("00000000-0000-0000-0000-000000000080"), "Antiparasitic", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), null, "Ivermectin", 12m, "30049099", true, false, "Merck", "Ivermectin 12mg", "Tab", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000001"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000003"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000004"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000005"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000006"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000007"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000008"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000009"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000010"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000011"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000012"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000013"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000014"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000015"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000016"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000017"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000018"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000019"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000020"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000021"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000022"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000023"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000024"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000025"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000026"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000027"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000028"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000029"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000030"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000031"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000032"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000033"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000034"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000035"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000036"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000037"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000038"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000039"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000040"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000041"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000042"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000043"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000044"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000045"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000046"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000047"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000048"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000049"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000050"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000051"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000052"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000053"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000054"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000055"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000056"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000057"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000058"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000059"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000060"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000061"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000062"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000063"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000064"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000065"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000066"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000067"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000068"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000069"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000070"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000071"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000072"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000073"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000074"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000075"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000076"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000077"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000078"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000079"));

            migrationBuilder.DeleteData(
                table: "Medicines",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000080"));
        }
    }
}
