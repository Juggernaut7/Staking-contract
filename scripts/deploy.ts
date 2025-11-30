import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", await deployer.getAddress());

  // Reward rate: 0.001 tokens per second per token staked (scaled to 18 decimals)
  const REWARD_RATE = ethers.parseEther("0.001");

  // Deploy StakingToken
  console.log("Deploying StakingToken...");
  const stakingToken = await ethers.deployContract("StakingToken");
  await stakingToken.waitForDeployment();
  const stakingTokenAddress = await stakingToken.getAddress();
  console.log("StakingToken deployed to:", stakingTokenAddress);

  // Deploy RewardToken
  console.log("Deploying RewardToken...");
  const rewardToken = await ethers.deployContract("RewardToken");
  await rewardToken.waitForDeployment();
  const rewardTokenAddress = await rewardToken.getAddress();
  console.log("RewardToken deployed to:", rewardTokenAddress);

  // Deploy Staking contract
  console.log("Deploying Staking contract...");
  const staking = await ethers.deployContract("Staking", [
    stakingTokenAddress,
    rewardTokenAddress,
    REWARD_RATE,
  ]);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log("Staking contract deployed to:", stakingAddress);

  // Set staking contract in RewardToken
  console.log("Setting staking contract in RewardToken...");
  await rewardToken.setStakingContract(stakingAddress);
  console.log("Staking contract set in RewardToken");

  console.log("\n=== Deployment Summary ===");
  console.log("StakingToken:", stakingTokenAddress);
  console.log("RewardToken:", rewardTokenAddress);
  console.log("Staking:", stakingAddress);
  console.log("Reward Rate:", REWARD_RATE.toString(), "tokens per second per token staked");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

