import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // Contract addresses from deployment
  const STAKING_TOKEN_ADDRESS = process.env.STAKING_TOKEN_ADDRESS || "0x...";
  const REWARD_TOKEN_ADDRESS = process.env.REWARD_TOKEN_ADDRESS || "0x...";
  const STAKING_ADDRESS = process.env.STAKING_ADDRESS || "0x...";

  console.log("Verifying contracts on Etherscan...");

  try {
    // Verify StakingToken
    if (STAKING_TOKEN_ADDRESS !== "0x...") {
      console.log("Verifying StakingToken at", STAKING_TOKEN_ADDRESS);
      await network.run("verify:verify", {
        address: STAKING_TOKEN_ADDRESS,
        constructorArguments: [],
      });
      console.log("✓ StakingToken verified");
    }

    // Verify RewardToken
    if (REWARD_TOKEN_ADDRESS !== "0x...") {
      console.log("Verifying RewardToken at", REWARD_TOKEN_ADDRESS);
      await network.run("verify:verify", {
        address: REWARD_TOKEN_ADDRESS,
        constructorArguments: [],
      });
      console.log("✓ RewardToken verified");
    }

    // Verify Staking contract
    if (STAKING_ADDRESS !== "0x...") {
      const REWARD_RATE = ethers.parseEther("0.001");
      console.log("Verifying Staking at", STAKING_ADDRESS);
      await network.run("verify:verify", {
        address: STAKING_ADDRESS,
        constructorArguments: [STAKING_TOKEN_ADDRESS, REWARD_TOKEN_ADDRESS, REWARD_RATE],
      });
      console.log("✓ Staking contract verified");
    }

    console.log("\n✅ All contracts verified successfully!");
  } catch (error: any) {
    if (error.message.includes("Already Verified")) {
      console.log("Contract already verified");
    } else {
      console.error("Verification error:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

