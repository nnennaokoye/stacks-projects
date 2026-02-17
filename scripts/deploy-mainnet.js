import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
  AnchorMode,
  broadcastTransaction,
  makeContractDeploy,
  privateKeyToAddress,
  TransactionVersion,
} from "@stacks/transactions";
import { StacksMainnet } from "@stacks/network";

const CONTRACT_NAME = process.env.CONTRACT_NAME ?? "tickets";
const PRIVATE_KEY = process.env.STACKS_PRIVATE_KEY;
const FEE = process.env.STX_FEE ? Number(process.env.STX_FEE) : 2000;
const NONCE = process.env.STX_NONCE ? Number(process.env.STX_NONCE) : undefined;

if (!PRIVATE_KEY) {
  throw new Error("Missing STACKS_PRIVATE_KEY in environment");
}

const contractPath = path.resolve("contracts", `${CONTRACT_NAME}.clar`);
const codeBody = fs.readFileSync(contractPath, "utf8");

const network = new StacksMainnet();
const senderAddress = privateKeyToAddress(PRIVATE_KEY, TransactionVersion.Mainnet);

const tx = await makeContractDeploy({
  contractName: CONTRACT_NAME,
  codeBody,
  senderKey: PRIVATE_KEY,
  fee: FEE,
  nonce: NONCE,
  network,
  anchorMode: AnchorMode.Any,
});

const result = await broadcastTransaction({ transaction: tx, network });

console.log(JSON.stringify({
  senderAddress,
  contractName: CONTRACT_NAME,
  fee: FEE,
  nonce: NONCE ?? "auto",
  result,
}, null, 2));
