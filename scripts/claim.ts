import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const STAKING_CONTRACT_ADDRESS = process.env.STAKING_CONTRACT_ADDRESS || "0x...";

  const [user] = await ethers.getSigners();
  console.log("Claiming rewards with account:", await user.getAddress());

  // Get staking contract
  const staking = await ethers.getContractAt("Staking", STAKING_CONTRACT_ADDRESS);

  // Check pending rewards
  const pendingRewards = await staking.getPendingRewards(await user.getAddress());
  console.log("Pending rewards:", ethers.formatEther(pendingRewards), "RWD");

  if (pendingRewards === 0n) {
    console.log("No rewards to claim");
    return;
  }

  // Get reward token balance before
  const rewardTokenAddress = await staking.rewardToken();
  const rewardToken = await ethers.getContractAt("RewardToken", rewardTokenAddress);
  const balanceBefore = await rewardToken.balanceOf(await user.getAddress());
  console.log("RWD balance before:", ethers.formatEther(balanceBefore));

  // Claim rewards
  console.log("Claiming rewards...");
  const claimTx = await staking.claimRewards();
  await claimTx.wait();
  console.log("Rewards claimed successfully!");

  // Check reward token balance after
  const balanceAfter = await rewardToken.balanceOf(await user.getAddress());
  console.log("RWD balance after:", ethers.formatEther(balanceAfter));
  console.log("Rewards received:", ethers.formatEther(balanceAfter - balanceBefore), "RWD");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

