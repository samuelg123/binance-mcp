// src/tools/binance-spot/account-api/getAccount.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { spotClient } from "../../../config/binanceClient.js";

export function registerBinanceGetAccount(server: McpServer) {
    server.tool(
        "BinanceGetAccount",
        "Get current account information.",
        {
            recvWindow: z.number().optional().describe("The value cannot be greater than 60000")
        },
        async ({ recvWindow }) => {
            try {
                const params: any = {};
                if (recvWindow !== undefined) params.recvWindow = recvWindow;
                
                const response = await spotClient.restAPI.getAccount(params);
                const data = await response.data();

                // Filter balances for testnet to reduce token usage
                const USE_TESTNET = process.env.BINANCE_USE_TESTNET === 'true';
                console.log(`BinanceGetAccount: USE_TESTNET=${USE_TESTNET}, original balances=${data.balances?.length}`);
                if (USE_TESTNET && data.balances) {
                    const relevantAssets = ['BTC', 'USDT', 'ETH', 'BNB'];
                    const filteredBalances = data.balances.filter((balance: any) => 
                        relevantAssets.includes(balance.asset)
                    );
                    console.log(`BinanceGetAccount: Filtered from ${data.balances.length} to ${filteredBalances.length} balances`);
                    data.balances = filteredBalances;
                }

                return {
                    content: [
                        {
                            type: "text",
                            text: `Retrieved account information. Account contains ${data.balances?.length || 0} balances. Response: ${JSON.stringify(data)}`
                        }
                    ]
                };
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                return {
                    content: [
                        { type: "text", text: `Failed to retrieve account information: ${errorMessage}` }
                    ],
                    isError: true
                };
            }
        }
    );
}
