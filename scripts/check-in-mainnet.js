import "dotenv/config";
import {
  AnchorMode,
  broadcastTransaction,
  makeContractCall,
  uintCV,
  privateKeyToAddress,
  TransactionVersion,
} from "@stacks/transactions";
import { StacksMainnet } from "@stacks/network";

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const CONTRACT_NAME = process.env.CONTRACT_NAME ?? "tickets";
const PRIVATE_KEY = process.env.STACKS_PRIVATE_KEY;
const TICKET_ID = process.env.TICKET_ID ? BigInt(process.env.TICKET_ID) : undefined;

const FEE = process.env.STX_FEE ? Number(process.env.STX_FEE) : 2000;
const NONCE = process.env.STX_NONCE ? Number(process.env.STX_NONCE) : undefined;

if (!CONTRACT_ADDRESS) throw new Error("Missing CONTRACT_ADDRESS in environment");
if (!PRIVATE_KEY) throw new Error("Missing STACKS_PRIVATE_KEY in environment");
if (TICKET_ID === undefined) throw new Error("Missing TICKET_ID in environment");

const network = new StacksMainnet();
const senderAddress = privateKeyToAddress(PRIVATE_KEY, TransactionVersion.Mainnet);

const tx = await makeContractCall({
  contractAddress: CONTRACT_ADDRESS,
  contractName: CONTRACT_NAME,
  functionName: "check-in",
  functionArgs: [uintCV(TICKET_ID)],
  senderKey: PRIVATE_KEY,
  fee: FEE,
  nonce: NONCE,
  network,
  anchorMode: AnchorMode.Any,
});

const result = await broadcastTransaction({ transaction: tx, network });

console.log(
  JSON.stringify(
    {
      senderAddress,
      contractId: `${CONTRACT_ADDRESS}.${CONTRACT_NAME}`,
      ticketId: TICKET_ID.toString(),
      fee: FEE,
      nonce: NONCE ?? "auto",
      result,
    },
    null,
    2
  )
);
