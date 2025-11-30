import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const STAKING_CONTRACT_ADDRESS = process.env.STAKING_CONTRACT_ADDRESS || "0x...";
  const WITHDRAW_AMOUNT = process.env.WITHDRAW_AMOUNT || ethers.parseEther("500");

  const [user] = await ethers.getSigners();
  console.log("Withdrawing with account:", await user.getAddress());

  // Get staking contract
  const staking = await ethers.getContractAt("Staking", STAKING_CONTRACT_ADDRESS);

  // Check current stake
  const userStake = await staking.userStakes(await user.getAddress());
  console.log("Current staked amount:", ethers.formatEther(userStake.amount), "STK");

  if (userStake.amount < WITHDRAW_AMOUNT) {
    console.log("Insufficient staked balance");
    return;
  }

  // Get staking token balance before
  const stakingTokenAddress = await staking.stakingToken();
  const stakingToken = await ethers.getContractAt("StakingToken", stakingTokenAddress);
  const balanceBefore = await stakingToken.balanceOf(await user.getAddress());
  console.log("STK balance before:", ethers.formatEther(balanceBefore));

  // Withdraw
  console.log("Withdrawing", ethers.formatEther(WITHDRAW_AMOUNT), "STK tokens...");
  const withdrawTx = await staking.withdraw(WITHDRAW_AMOUNT);
  await withdrawTx.wait();
  console.log("Withdrawal successful!");

  // Check balances after
  const balanceAfter = await stakingToken.balanceOf(await user.getAddress());
  const userStakeAfter = await staking.userStakes(await user.getAddress());
  console.log("STK balance after:", ethers.formatEther(balanceAfter));
  console.log("Remaining staked:", ethers.formatEther(userStakeAfter.amount), "STK");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

