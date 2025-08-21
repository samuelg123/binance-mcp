import { walletClient } from './build/config/binanceClient.js';

async function testOptimizedFundingWallet() {
  console.log('Testing optimized funding wallet response...\n');
  
  try {
    // Test with BNB specifically
    console.log('1. Fetching BNB balance only:');
    const response = await walletClient.restAPI.fundingWallet({ asset: 'BNB' });
    const data = await response.data();
    
    console.log('Raw response size:', JSON.stringify(data).length, 'bytes');
    console.log('Data:', JSON.stringify(data, null, 2));
    
    console.log('\n2. Testing without asset filter (all assets):');
    const allResponse = await walletClient.restAPI.fundingWallet({});
    const allData = await allResponse.data();
    
    // Filter non-zero balances
    const nonZeroAssets = allData.filter(item => 
      parseFloat(item.free) > 0 || 
      parseFloat(item.locked) > 0 || 
      parseFloat(item.freeze) > 0 || 
      parseFloat(item.withdrawing) > 0
    );
    
    console.log('Total assets returned:', allData.length);
    console.log('Assets with non-zero balance:', nonZeroAssets.length);
    console.log('Response size (all):', JSON.stringify(allData).length, 'bytes');
    console.log('Response size (filtered):', JSON.stringify(nonZeroAssets).length, 'bytes');
    console.log('\nNon-zero assets:', JSON.stringify(nonZeroAssets, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testOptimizedFundingWallet();