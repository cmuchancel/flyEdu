const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// API route for getting people data
app.get('/api/people', (req, res) => {
  // Static data for now
  const people = [
    {
      id: 1,
      name: 'John Doe',
      collegeClass: 'Freshman',
      timeLanded: '2024-01-15 10:30 AM',
      phoneNumber: '(555) 123-4567',
      status: 'landed'
    },
    {
      id: 2,
      name: 'Jane Smith',
      collegeClass: 'Sophomore',
      timeLanded: '2024-01-15 11:15 AM',
      phoneNumber: '(555) 234-5678',
      status: 'looking-for-match'
    },
    {
      id: 3,
      name: 'Bob Johnson',
      collegeClass: 'Junior',
      timeLanded: '2024-01-15 12:00 PM',
      phoneNumber: '(555) 345-6789',
      status: 'match-found'
    },
    {
      id: 4,
      name: 'Alice Williams',
      collegeClass: 'Senior',
      timeLanded: '2024-01-15 1:45 PM',
      phoneNumber: '(555) 456-7890',
      status: 'in-flight'
    },
    {
      id: 5,
      name: 'Charlie Brown',
      collegeClass: 'Graduate',
      timeLanded: '2024-01-15 2:30 PM',
      phoneNumber: '(555) 567-8901',
      status: 'landed'
    }
  ];

  res.json(people);
});

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

