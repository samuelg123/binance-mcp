import dotenv from 'dotenv';
import { walletClient } from './build/config/binanceClient.js';

dotenv.config();

async function testWalletBalances() {
  console.log('=== Testing Binance Wallet Balances ===\n');
  
  try {
    // 1. Test Funding Wallet
    console.log('1. Funding Wallet Balance:');
    try {
      const fundingResponse = await walletClient.restAPI.fundingWallet({ asset: 'BNB' });
      const fundingData = await fundingResponse.data();
      console.log('Funding Wallet:', JSON.stringify(fundingData, null, 2));
    } catch (error) {
      console.log('Funding Wallet Error:', error.message);
    }
    
    console.log('\n---\n');
    
    // 2. Test User Asset
    console.log('2. User Asset Balance:');
    try {
      const assetResponse = await walletClient.restAPI.userAsset({ asset: 'BNB' });
      const assetData = await assetResponse.data();
      console.log('User Asset:', JSON.stringify(assetData, null, 2));
    } catch (error) {
      console.log('User Asset Error:', error.message);
    }
    
    console.log('\n---\n');
    
    // 3. Test Query User Wallet Balance
    console.log('3. Query User Wallet Balance:');
    try {
      const walletResponse = await walletClient.restAPI.queryUserWalletBalance();
      const walletData = await walletResponse.data();
      console.log('Wallet Balance:', JSON.stringify(walletData, null, 2));
    } catch (error) {
      console.log('Wallet Balance Error:', error.message);
    }
    
    console.log('\n---\n');
    
    // 4. Test All Coins Information (for BNB)
    console.log('4. All Coins Information (BNB):');
    try {
      const coinsResponse = await walletClient.restAPI.allCoinsInformation();
      const coinsData = await coinsResponse.data();
      const bnbInfo = coinsData.find(coin => coin.coin === 'BNB');
      console.log('BNB Info:', JSON.stringify(bnbInfo, null, 2));
    } catch (error) {
      console.log('All Coins Error:', error.message);
    }
    
  } catch (error) {
    console.error('Fatal error:', error);
  }
}

testWalletBalances();