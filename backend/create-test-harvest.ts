import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function createTestHarvest() {
  try {
    console.log('\n=== Creating Test Harvest ===\n');
    
    // 1. Login to get token
    console.log('1. Logging in...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'farmer1@agrichain.com',
      password: 'Password123!'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✓ Login successful');
    console.log(`✓ Token: ${token.substring(0, 20)}...`);
    
    // 2. Create harvest
    console.log('\n2. Creating harvest...');
    const harvestData = {
      farmName: 'Test Farm',
      farmerName: 'Test Farmer',
      cropType: 'FRUITS',
      quantity: 500,
      unit: 'kg',
      harvestDate: new Date().toISOString(),
      location: 'Test Location, India',
      expectedYield: 600,
      actualYield: 500,
      weatherConditions: 'Sunny',
      qualityNotes: 'Good quality harvest'
    };
    
    const harvestResponse = await axios.post(
      `${API_URL}/harvests`,
      harvestData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const harvest = harvestResponse.data.data;
    console.log('✓ Harvest created successfully!');
    console.log(`✓ Harvest ID: ${harvest.id}`);
    console.log(`✓ Farm: ${harvest.farmName}`);
    console.log(`✓ Crop: ${harvest.cropType}`);
    console.log(`✓ Quantity: ${harvest.quantity} ${harvest.unit}`);
    console.log(`✓ Status: ${harvest.status}`);
    
    // 3. Update status to HARVESTED
    console.log('\n3. Updating harvest status...');
    await axios.patch(
      `${API_URL}/harvests/${harvest.id}`,
      { status: 'HARVESTED' },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('✓ Status updated to HARVESTED');
    
    console.log('\n=== SUCCESS ===');
    console.log(`\nYou can now convert harvest ${harvest.id} to a product!`);
    console.log('\nSteps:');
    console.log('1. Refresh the frontend (F5)');
    console.log('2. Go to Quality Control → Inspect this harvest');
    console.log('3. Grade it (A/B/C)');
    console.log('4. Go to Harvest → Convert to Product');
    console.log('5. It will work with this real UUID!\n');
    
  } catch (error: any) {
    console.error('\n❌ Error:', error.response?.data || error.message);
    if (error.response?.data?.errors) {
      console.error('Validation errors:', error.response.data.errors);
    }
  }
}

createTestHarvest();
