using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using MediSync.API.Models.PharmCare;

namespace MediSync.API.Data.Seeders
{
    public static class MedicineSeeder
    {
        public static void SeedMedicines(ModelBuilder modelBuilder)
        {
            // Seed a comprehensive list of worldwide medicines with different dosages.
            var medicines = new List<Medicine>
            {
                // Paracetamol
                CreateMedicine("MED-001", "Paracetamol 500mg", "Paracetamol", "Analgesic", "GSK", "Tab", "30049099", 12),
                CreateMedicine("MED-002", "Paracetamol 650mg", "Paracetamol", "Analgesic", "GSK", "Tab", "30049099", 12),
                CreateMedicine("MED-003", "Paracetamol 250mg Syrup", "Paracetamol", "Analgesic", "GSK", "Bottle", "30049099", 12),
                CreateMedicine("MED-004", "Paracetamol IV 1000mg", "Paracetamol", "Analgesic", "GSK", "Vial", "30049099", 12),
                
                // Amoxicillin & Penicillins
                CreateMedicine("MED-005", "Amoxicillin 250mg", "Amoxicillin", "Antibiotic", "Pfizer", "Cap", "30041010", 12),
                CreateMedicine("MED-006", "Amoxicillin 500mg", "Amoxicillin", "Antibiotic", "Pfizer", "Cap", "30041010", 12),
                CreateMedicine("MED-007", "Amoxicillin + Clavulanate 625mg", "Amoxicillin, Clavulanate", "Antibiotic", "Sun Pharma", "Tab", "30041010", 12),
                CreateMedicine("MED-008", "Amoxicillin + Clavulanate 1.2g IV", "Amoxicillin, Clavulanate", "Antibiotic", "Sun Pharma", "Vial", "30041010", 12),
                CreateMedicine("MED-009", "Penicillin V 250mg", "Phenoxymethylpenicillin", "Antibiotic", "Pfizer", "Tab", "30041010", 12),
                
                // NSAIDs
                CreateMedicine("MED-010", "Ibuprofen 200mg", "Ibuprofen", "NSAID", "Cipla", "Tab", "30049099", 12),
                CreateMedicine("MED-011", "Ibuprofen 400mg", "Ibuprofen", "NSAID", "Cipla", "Tab", "30049099", 12),
                CreateMedicine("MED-012", "Diclofenac 50mg", "Diclofenac", "NSAID", "Novartis", "Tab", "30049099", 12),
                CreateMedicine("MED-013", "Diclofenac Gel 1%", "Diclofenac", "NSAID", "Novartis", "Tube", "30049099", 12),
                CreateMedicine("MED-014", "Naproxen 250mg", "Naproxen", "NSAID", "Bayer", "Tab", "30049099", 12),
                CreateMedicine("MED-015", "Naproxen 500mg", "Naproxen", "NSAID", "Bayer", "Tab", "30049099", 12),
                CreateMedicine("MED-016", "Celecoxib 200mg", "Celecoxib", "NSAID", "Pfizer", "Cap", "30049099", 12),

                // Gastrointestinal (PPIs, Antacids)
                CreateMedicine("MED-017", "Omeprazole 20mg", "Omeprazole", "PPI", "Dr. Reddy's", "Cap", "30049039", 12),
                CreateMedicine("MED-018", "Omeprazole 40mg", "Omeprazole", "PPI", "Dr. Reddy's", "Cap", "30049039", 12),
                CreateMedicine("MED-019", "Pantoprazole 40mg", "Pantoprazole", "PPI", "Aristo", "Tab", "30049039", 12),
                CreateMedicine("MED-020", "Pantoprazole 40mg IV", "Pantoprazole", "PPI", "Aristo", "Vial", "30049039", 12),
                CreateMedicine("MED-021", "Esomeprazole 40mg", "Esomeprazole", "PPI", "AstraZeneca", "Tab", "30049039", 12),
                CreateMedicine("MED-022", "Ranitidine 150mg", "Ranitidine", "H2 Blocker", "GSK", "Tab", "30049039", 12),
                CreateMedicine("MED-023", "Ondansetron 4mg", "Ondansetron", "Antiemetic", "Cipla", "Tab", "30049099", 12),
                CreateMedicine("MED-024", "Ondansetron 2mg/ml Injection", "Ondansetron", "Antiemetic", "Cipla", "Ampoule", "30049099", 12),

                // Anti-diabetics
                CreateMedicine("MED-025", "Metformin 500mg", "Metformin", "Anti-diabetic", "Abbott", "Tab", "30049099", 12),
                CreateMedicine("MED-026", "Metformin 1000mg SR", "Metformin", "Anti-diabetic", "Abbott", "Tab", "30049099", 12),
                CreateMedicine("MED-027", "Glimepiride 1mg", "Glimepiride", "Anti-diabetic", "Sanofi", "Tab", "30049099", 12),
                CreateMedicine("MED-028", "Glimepiride 2mg", "Glimepiride", "Anti-diabetic", "Sanofi", "Tab", "30049099", 12),
                CreateMedicine("MED-029", "Insulin Glargine 100IU/ml", "Insulin Glargine", "Anti-diabetic", "Novo Nordisk", "Pen", "30043110", 5),
                CreateMedicine("MED-030", "Insulin Human Rapid 40IU/ml", "Insulin Human", "Anti-diabetic", "Novo Nordisk", "Vial", "30043110", 5),

                // Cardiovascular (Anti-hypertensives, Statins, Blood thinners)
                CreateMedicine("MED-031", "Amlodipine 5mg", "Amlodipine", "Anti-hypertensive", "Mankind", "Tab", "30049099", 12),
                CreateMedicine("MED-032", "Amlodipine 10mg", "Amlodipine", "Anti-hypertensive", "Mankind", "Tab", "30049099", 12),
                CreateMedicine("MED-033", "Losartan 50mg", "Losartan", "Anti-hypertensive", "Sun Pharma", "Tab", "30049099", 12),
                CreateMedicine("MED-034", "Telmisartan 40mg", "Telmisartan", "Anti-hypertensive", "Glenmark", "Tab", "30049099", 12),
                CreateMedicine("MED-035", "Metoprolol 25mg", "Metoprolol", "Beta Blocker", "AstraZeneca", "Tab", "30049099", 12),
                CreateMedicine("MED-036", "Metoprolol 50mg", "Metoprolol", "Beta Blocker", "AstraZeneca", "Tab", "30049099", 12),
                CreateMedicine("MED-037", "Atorvastatin 10mg", "Atorvastatin", "Statin", "Torrent", "Tab", "30049099", 12),
                CreateMedicine("MED-038", "Atorvastatin 20mg", "Atorvastatin", "Statin", "Torrent", "Tab", "30049099", 12),
                CreateMedicine("MED-039", "Rosuvastatin 10mg", "Rosuvastatin", "Statin", "Sun Pharma", "Tab", "30049099", 12),
                CreateMedicine("MED-040", "Aspirin 75mg", "Aspirin", "Antiplatelet", "Bayer", "Tab", "30049099", 12),
                CreateMedicine("MED-041", "Clopidogrel 75mg", "Clopidogrel", "Antiplatelet", "Sanofi", "Tab", "30049099", 12),
                CreateMedicine("MED-042", "Warfarin 5mg", "Warfarin", "Anticoagulant", "Bristol-Myers", "Tab", "30049099", 12),

                // Respiratory (Asthma, Allergies)
                CreateMedicine("MED-043", "Cetirizine 10mg", "Cetirizine", "Antihistamine", "Cipla", "Tab", "30049099", 12),
                CreateMedicine("MED-044", "Levocetirizine 5mg", "Levocetirizine", "Antihistamine", "Sun Pharma", "Tab", "30049099", 12),
                CreateMedicine("MED-045", "Montelukast 10mg", "Montelukast", "Leukotriene Inhibitor", "Cipla", "Tab", "30049099", 12),
                CreateMedicine("MED-046", "Salbutamol Inhaler 100mcg", "Salbutamol", "Bronchodilator", "GSK", "Inhaler", "30049099", 12),
                CreateMedicine("MED-047", "Budesonide + Formoterol Inhaler", "Budesonide, Formoterol", "Corticosteroid", "AstraZeneca", "Inhaler", "30049099", 12),
                
                // Antibiotics & Antivirals (Expanded)
                CreateMedicine("MED-048", "Azithromycin 250mg", "Azithromycin", "Antibiotic", "Pfizer", "Tab", "30041010", 12),
                CreateMedicine("MED-049", "Azithromycin 500mg", "Azithromycin", "Antibiotic", "Pfizer", "Tab", "30041010", 12),
                CreateMedicine("MED-050", "Ciprofloxacin 500mg", "Ciprofloxacin", "Antibiotic", "Bayer", "Tab", "30041010", 12),
                CreateMedicine("MED-051", "Ceftriaxone 1g Injection", "Ceftriaxone", "Antibiotic", "Aristo", "Vial", "30041010", 12),
                CreateMedicine("MED-052", "Doxycycline 100mg", "Doxycycline", "Antibiotic", "Pfizer", "Cap", "30041010", 12),
                CreateMedicine("MED-053", "Acyclovir 400mg", "Acyclovir", "Antiviral", "GSK", "Tab", "30049099", 12),
                CreateMedicine("MED-054", "Oseltamivir 75mg", "Oseltamivir", "Antiviral", "Roche", "Cap", "30049099", 12),

                // CNS (Antidepressants, Anticonvulsants, Sedatives)
                CreateMedicine("MED-055", "Sertraline 50mg", "Sertraline", "SSRI", "Pfizer", "Tab", "30049099", 12),
                CreateMedicine("MED-056", "Escitalopram 10mg", "Escitalopram", "SSRI", "Lundbeck", "Tab", "30049099", 12),
                CreateMedicine("MED-057", "Amitriptyline 25mg", "Amitriptyline", "TCA", "Sun Pharma", "Tab", "30049099", 12),
                CreateMedicine("MED-058", "Alprazolam 0.25mg", "Alprazolam", "Benzodiazepine", "Pfizer", "Tab", "30049099", 12),
                CreateMedicine("MED-059", "Alprazolam 0.5mg", "Alprazolam", "Benzodiazepine", "Pfizer", "Tab", "30049099", 12),
                CreateMedicine("MED-060", "Clonazepam 0.5mg", "Clonazepam", "Benzodiazepine", "Roche", "Tab", "30049099", 12),
                CreateMedicine("MED-061", "Levetiracetam 500mg", "Levetiracetam", "Anticonvulsant", "UCB", "Tab", "30049099", 12),
                CreateMedicine("MED-062", "Gabapentin 300mg", "Gabapentin", "Anticonvulsant", "Pfizer", "Cap", "30049099", 12),

                // Supplements & Vitamins
                CreateMedicine("MED-063", "Vitamin C 500mg", "Ascorbic Acid", "Supplement", "Abbott", "Tab", "29362700", 18),
                CreateMedicine("MED-064", "Vitamin D3 60000 IU", "Cholecalciferol", "Supplement", "Sun Pharma", "Cap", "29362700", 18),
                CreateMedicine("MED-065", "Multivitamin & Mineral", "Multivitamins", "Supplement", "GSK", "Cap", "29362700", 18),
                CreateMedicine("MED-066", "Calcium Sandoz 500mg", "Calcium Carbonate", "Supplement", "Novartis", "Tab", "29362700", 18),
                CreateMedicine("MED-067", "Folic Acid 5mg", "Folic Acid", "Supplement", "Pfizer", "Tab", "29362700", 18),
                CreateMedicine("MED-068", "Iron Sucrose Injection", "Iron", "Supplement", "Vifor", "Ampoule", "29362700", 12),

                // Steroids & Hormones
                CreateMedicine("MED-069", "Prednisolone 5mg", "Prednisolone", "Corticosteroid", "Pfizer", "Tab", "30049099", 12),
                CreateMedicine("MED-070", "Prednisolone 10mg", "Prednisolone", "Corticosteroid", "Pfizer", "Tab", "30049099", 12),
                CreateMedicine("MED-071", "Dexamethasone 0.5mg", "Dexamethasone", "Corticosteroid", "Zydus", "Tab", "30049099", 12),
                CreateMedicine("MED-072", "Dexamethasone 4mg/ml Injection", "Dexamethasone", "Corticosteroid", "Zydus", "Ampoule", "30049099", 12),
                CreateMedicine("MED-073", "Levothyroxine 50mcg", "Levothyroxine", "Thyroid Hormone", "Abbott", "Tab", "30043919", 12),
                CreateMedicine("MED-074", "Levothyroxine 100mcg", "Levothyroxine", "Thyroid Hormone", "Abbott", "Tab", "30043919", 12),

                // Miscellaneous
                CreateMedicine("MED-075", "Loperamide 2mg", "Loperamide", "Antidiarrheal", "J&J", "Cap", "30049099", 12),
                CreateMedicine("MED-076", "Lactulose 10g/15ml Solution", "Lactulose", "Laxative", "Abbott", "Bottle", "30049099", 12),
                CreateMedicine("MED-077", "Fluconazole 150mg", "Fluconazole", "Antifungal", "Pfizer", "Tab", "30049099", 12),
                CreateMedicine("MED-078", "Clotrimazole 1% Cream", "Clotrimazole", "Antifungal", "Bayer", "Tube", "30049099", 12),
                CreateMedicine("MED-079", "Permethrin 5% Lotion", "Permethrin", "Antiparasitic", "Galderma", "Bottle", "30049099", 12),
                CreateMedicine("MED-080", "Ivermectin 12mg", "Ivermectin", "Antiparasitic", "Merck", "Tab", "30049099", 12)
            };

            modelBuilder.Entity<Medicine>().HasData(medicines);
        }

        private static Medicine CreateMedicine(string idStr, string name, string generic, string category, string manufacturer, string unit, string hsn, decimal gst)
        {
            int idNum = int.Parse(idStr.Replace("MED-", ""));
            Guid id = new Guid($"00000000-0000-0000-0000-{idNum:D12}");
            var staticDate = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            return new Medicine
            {
                Id = id,
                Name = name,
                GenericName = generic,
                Category = category,
                Manufacturer = manufacturer,
                Unit = unit,
                HsnCode = hsn,
                GstRate = gst,
                IsActive = true,
                CreatedAt = staticDate,
                UpdatedAt = staticDate
            };
        }
    }
}
