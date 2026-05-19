#!/usr/bin/env node
const axios = require('axios');

console.log('🔍 Testing Complete System...');
console.log('=' . repeat(50));

const BASE_URL = 'http://localhost:8080/api';

async function testSystem() {
    try {
        console.log('1. 🔐 Testing Login API...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@mdms.com',
            password: 'admin123'
        });
        
        console.log('✅ Login successful');
        const token = loginResponse.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        
        console.log('2. 📊 Testing Dashboard Stats API...');
        const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/stats`, { headers });
        console.log('✅ Dashboard stats:', JSON.stringify(dashboardResponse.data.data, null, 2));
        
        console.log('3. 📍 Testing Areas API...');
        const areasResponse = await axios.get(`${BASE_URL}/areas`, { headers });
        console.log(`✅ Areas found: ${areasResponse.data.pagination.total}`);
        
        console.log('4. 🏢 Testing Buildings API...');
        const buildingsResponse = await axios.get(`${BASE_URL}/buildings`, { headers });
        console.log(`✅ Buildings found: ${buildingsResponse.data.pagination.total}`);
        
        console.log('5. 🏗️ Testing Floors API...');
        const floorsResponse = await axios.get(`${BASE_URL}/floors`, { headers });
        console.log(`✅ Floors found: ${floorsResponse.data.pagination.total}`);
        
        console.log('6. 🚪 Testing Rooms API...');
        const roomsResponse = await axios.get(`${BASE_URL}/rooms`, { headers });
        console.log(`✅ Rooms found: ${roomsResponse.data.pagination.total}`);
        
        console.log('7. 👥 Testing Vendors API...');
        const vendorsResponse = await axios.get(`${BASE_URL}/vendors`, { headers });
        console.log(`✅ Vendors found: ${vendorsResponse.data.pagination.total}`);
        
        console.log('\n🎉 All tests passed! System is working correctly');
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        process.exit(1);
    }
}

testSystem();
