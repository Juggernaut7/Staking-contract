import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // Get contract addresses (you can modify these or pass as arguments)
  const STAKING_TOKEN_ADDRESS = process.env.STAKING_TOKEN_ADDRESS || "0x...";
  const STAKING_CONTRACT_ADDRESS = process.env.STAKING_CONTRACT_ADDRESS || "0x...";
  const STAKE_AMOUNT = process.env.STAKE_AMOUNT || ethers.parseEther("1000");

  const [user] = await ethers.getSigners();
  console.log("Staking with account:", await user.getAddress());

  // Get contracts
  const stakingToken = await ethers.getContractAt("StakingToken", STAKING_TOKEN_ADDRESS);
  const staking = await ethers.getContractAt("Staking", STAKING_CONTRACT_ADDRESS);

  // Check balance
  const balance = await stakingToken.balanceOf(await user.getAddress());
  console.log("Current STK balance:", ethers.formatEther(balance));

  if (balance < STAKE_AMOUNT) {
    console.log("Insufficient balance. Minting tokens...");
    await stakingToken.mint(await user.getAddress(), STAKE_AMOUNT);
    console.log("Tokens minted");
  }

  // Approve staking contract
  console.log("Approving staking contract...");
  const approveTx = await stakingToken.approve(STAKING_CONTRACT_ADDRESS, STAKE_AMOUNT);
  await approveTx.wait();
  console.log("Approval confirmed");

  // Stake tokens
  console.log("Staking", ethers.formatEther(STAKE_AMOUNT), "STK tokens...");
  const stakeTx = await staking.stake(STAKE_AMOUNT);
  await stakeTx.wait();
  console.log("Staking successful!");

  // Check staked amount
  const userStake = await staking.userStakes(await user.getAddress());
  console.log("Total staked:", ethers.formatEther(userStake.amount), "STK");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

