// src/tools/binance-wallet/asset-api/fundingWallet.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { walletClient } from "../../../config/binanceClient.js";

export function registerBinanceWalletFundingWallet(server: McpServer) {
    server.tool(
        "BinanceWalletFundingWallet",
        "Get funding wallet balance.",
        {
            asset: z.string().optional().describe("Asset symbol"),
            needBtcValuation: z.boolean().optional().describe("Whether to include BTC valuation"),
            recvWindow: z.number().optional().describe("The value cannot be greater than 60000")
        },
        async ({ asset, needBtcValuation, recvWindow }) => {
            try {
                const params: any = {};
                if (asset !== undefined) params.asset = asset;
                if (needBtcValuation !== undefined) params.needBtcValuation = needBtcValuation;
                if (recvWindow !== undefined) params.recvWindow = recvWindow;
                
                const response = await walletClient.restAPI.fundingWallet(params);
                const data = await response.data();

                // Filter out zero balances and format the response
                const filteredData = Array.isArray(data) 
                    ? data.filter((item: any) => 
                        parseFloat(item.free) > 0 || 
                        parseFloat(item.locked) > 0 || 
                        parseFloat(item.freeze) > 0 || 
                        parseFloat(item.withdrawing) > 0
                      )
                    : data;

                // Create a summary for better readability
                const summary = Array.isArray(filteredData) 
                    ? `Found ${filteredData.length} assets with non-zero balances`
                    : 'Single asset balance retrieved';

                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                summary: summary,
                                data: filteredData
                            }, null, 2)
                        }
                    ]
                };
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                return {
                    content: [
                        { type: "text", text: `Failed to retrieve funding wallet balance: ${errorMessage}` }
                    ],
                    isError: true
                };
            }
        }
    );
}