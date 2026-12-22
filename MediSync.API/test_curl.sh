#!/bin/bash
curl -i -X POST http://localhost:5226/api/nexcare/radiologyorders \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "e1f8d4a6-9f75-4c07-b2e1-4c919d854e4c",
    "notes": "Test curl",
    "scans": [
      {
        "scanName": "Test",
        "price": 100
      }
    ]
  }'
