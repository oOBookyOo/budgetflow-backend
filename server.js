const express = require('express');
const cors = require('cors');
const { Configuration, PlaidApi, PlaidEnvironments } = require('plaid');
require('dotenv').config();

const app = express();

// CORS Configuration
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

const configuration = new Configuration({
  basePath: PlaidEnvironments.sandbox,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

const client = new PlaidApi(configuration);

app.get('/', (req, res) => {
  res.json({ status: 'Server running', port: process.env.PORT });
});

app.post('/api/plaid/create-link-token', async (req, res) => {
  try {
    const { user_id } = req.body;
    console.log('Creating link token for user:', user_id);

    const response = await client.linkTokenCreate({
      user: { client_user_id: user_id },
      client_name: 'BudgetFlow',
      products: ['transactions'],
      country_codes: ['FR'],
      language: 'fr',
    });

    res.json({
      link_token: response.data.link_token,
      expiration: response.data.expiration,
    });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/plaid/exchange-token', async (req, res) => {
  try {
    const { public_token, user_id } = req.body;
    console.log('Exchanging token for user:', user_id);

    res.json({
      success: true,
      message: 'Bank connected successfully',
      user_id: user_id,
    });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/subscriptions', (req, res) => {
  try {
    const { user_id } = req.query;
    console.log('Fetching subscriptions for user:', user_id);

    const subscriptions = [
      {
        name: 'Netflix',
        amount: 9.99,
        frequency: 'monthly',
        days_since_use: 45,
        risk: 'high',
        annual_cost: 119.88,
      },
      {
        name: 'Spotify',
        amount: 11.99,
        frequency: 'monthly',
        days_since_use: 50,
        risk: 'high',
        annual_cost: 143.88,
      },
      {
        name: 'Box Internet',
        amount: 49,
        frequency: 'monthly',
        days_since_use: 1,
        risk: 'low',
        annual_cost: 588,
      },
      {
        name: 'Microsoft 365',
        amount: 69,
        frequency: 'yearly',
        days_since_use: 6,
        risk: 'low',
        annual_cost: 69,
      },
    ];

    res.json({
      subscriptions: subscriptions,
      total_found: subscriptions.length,
      last_updated: new Date(),
    });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n✅ Server running on http://localhost:${PORT}`);
  console.log(`\n📚 Available routes:`);
  console.log(`  GET  http://localhost:${PORT}/`);
  console.log(`  POST http://localhost:${PORT}/api/plaid/create-link-token`);
  console.log(`  POST http://localhost:${PORT}/api/plaid/exchange-token`);
  console.log(`  GET  http://localhost:${PORT}/api/subscriptions\n`);
});