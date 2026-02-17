import { describe, expect, it } from "vitest";
import {
  uintCV,
  stringAsciiCV,
  principalCV,
  boolCV,
  cvToValue,
} from "@stacks/transactions";

describe("tickets contract", () => {
  it("creates an event and sells a ticket", () => {
    const accounts = simnet.getAccounts();
    const deployer = accounts.get("deployer")!;
    const wallet1 = accounts.get("wallet_1")!;

    const create = simnet.callPublicFn(
      "tickets",
      "create-event",
      [stringAsciiCV("Devcon"), uintCV(1000), uintCV(2)],
      deployer
    );

    expect(create.result).toBeOk(uintCV(1));

    const buy1 = simnet.callPublicFn(
      "tickets",
      "buy-ticket",
      [uintCV(1)],
      wallet1
    );

    expect(buy1.result).toBeOk(uintCV(1));

    const ticket = simnet.callReadOnlyFn(
      "tickets",
      "get-ticket",
      [uintCV(1)],
      deployer
    );

    expect(ticket.result).toBeSome();
    const ticketValue = cvToValue(ticket.result);
    expect(ticketValue).toEqual({
      eventId: 1n,
      owner: wallet1,
      used: false,
    });
  });

  it("transfers and checks in a ticket", () => {
    const accounts = simnet.getAccounts();
    const deployer = accounts.get("deployer")!;
    const wallet1 = accounts.get("wallet_1")!;
    const wallet2 = accounts.get("wallet_2")!;

    const create = simnet.callPublicFn(
      "tickets",
      "create-event",
      [stringAsciiCV("Concert"), uintCV(0), uintCV(1)],
      deployer
    );
    expect(create.result).toBeOk(uintCV(1));

    const buy = simnet.callPublicFn(
      "tickets",
      "buy-ticket",
      [uintCV(1)],
      wallet1
    );
    expect(buy.result).toBeOk(uintCV(1));

    const transfer = simnet.callPublicFn(
      "tickets",
      "transfer-ticket",
      [uintCV(1), principalCV(wallet2)],
      wallet1
    );
    expect(transfer.result).toBeOk(boolCV(true));

    const checkin = simnet.callPublicFn(
      "tickets",
      "check-in",
      [uintCV(1)],
      deployer
    );
    expect(checkin.result).toBeOk(boolCV(true));

    const transferAfterUse = simnet.callPublicFn(
      "tickets",
      "transfer-ticket",
      [uintCV(1), principalCV(wallet1)],
      wallet2
    );
    expect(transferAfterUse.result).toBeErr(uintCV(103));
  });
});
