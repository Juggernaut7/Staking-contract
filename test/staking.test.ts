import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Staking System", function () {
  let stakingToken: any;
  let rewardToken: any;
  let staking: any;
  let owner: any;
  let user1: any;
  let user2: any;

  // Reward rate: 1e15 = 0.001 tokens per second per token staked
  const REWARD_RATE = ethers.parseEther("0.001"); // 1e15 scaled to 18 decimals
  const INITIAL_SUPPLY = ethers.parseEther("1000000");

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy StakingToken
    stakingToken = await ethers.deployContract("StakingToken");

    // Deploy RewardToken
    rewardToken = await ethers.deployContract("RewardToken");

    // Deploy Staking contract
    staking = await ethers.deployContract("Staking", [
      await stakingToken.getAddress(),
      await rewardToken.getAddress(),
      REWARD_RATE,
    ]);

    // Set staking contract in RewardToken
    await rewardToken.setStakingContract(await staking.getAddress());

    // Mint tokens to users for testing
    await stakingToken.mint(await user1.getAddress(), ethers.parseEther("10000"));
    await stakingToken.mint(await user2.getAddress(), ethers.parseEther("10000"));
  });

  describe("Deployment", function () {
    it("Should deploy tokens with correct names and symbols", async function () {
      expect(await stakingToken.name()).to.equal("Staking Token");
      expect(await stakingToken.symbol()).to.equal("STK");
      expect(await rewardToken.name()).to.equal("Reward Token");
      expect(await rewardToken.symbol()).to.equal("RWD");
    });

    it("Should set correct reward rate", async function () {
      expect(await staking.rewardRate()).to.equal(REWARD_RATE);
    });
  });

  describe("Staking", function () {
    it("Should allow users to stake tokens", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      const userStake = await staking.userStakes(await user1.getAddress());
      expect(userStake.amount).to.equal(stakeAmount);
      expect(userStake.lastUpdateTime).to.be.gt(0n);
    });

    it("Should transfer tokens to staking contract", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      expect(await stakingToken.balanceOf(await staking.getAddress())).to.equal(stakeAmount);
      expect(await stakingToken.balanceOf(await user1.getAddress())).to.equal(ethers.parseEther("9000"));
    });

    it("Should emit Staked event", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      
      await expect(staking.connect(user1).stake(stakeAmount))
        .to.emit(staking, "Staked")
        .withArgs(await user1.getAddress(), stakeAmount);
    });

    it("Should revert if staking zero amount", async function () {
      await expect(staking.connect(user1).stake(0n))
        .to.be.revertedWith("Amount must be greater than 0");
    });
  });

  describe("Rewards Calculation", function () {
    it("Should calculate pending rewards correctly", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      // Increase time by 100 seconds
      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine", []);

      // Expected reward: 1000 * 0.001 * 100 = 100 tokens
      const expectedReward = ethers.parseEther("100");
      const pendingRewards = await staking.getPendingRewards(await user1.getAddress());
      
      // Allow small rounding difference
      expect(pendingRewards).to.be.closeTo(expectedReward, ethers.parseEther("0.01"));
    });

    it("Should accumulate rewards over time", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      // First time period: 50 seconds
      await ethers.provider.send("evm_increaseTime", [50]);
      await ethers.provider.send("evm_mine", []);
      
      let pendingRewards = await staking.getPendingRewards(await user1.getAddress());
      expect(pendingRewards).to.be.gt(0n);

      // Second time period: another 50 seconds
      await ethers.provider.send("evm_increaseTime", [50]);
      await ethers.provider.send("evm_mine", []);

      pendingRewards = await staking.getPendingRewards(await user1.getAddress());
      // Should have more rewards now
      expect(pendingRewards).to.be.gt(ethers.parseEther("50"));
    });

    it("Should return zero rewards for non-stakers", async function () {
      const pendingRewards = await staking.getPendingRewards(await user1.getAddress());
      expect(pendingRewards).to.equal(0n);
    });
  });

  describe("Claiming Rewards", function () {
    it("Should allow users to claim rewards", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      // Increase time by 100 seconds
      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine", []);

      const balanceBefore = await rewardToken.balanceOf(await user1.getAddress());
      await staking.connect(user1).claimRewards();
      const balanceAfter = await rewardToken.balanceOf(await user1.getAddress());

      expect(balanceAfter).to.be.gt(balanceBefore);
    });

    it("Should reset pending rewards after claiming", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine", []);

      await staking.connect(user1).claimRewards();
      
      const pendingRewards = await staking.getPendingRewards(await user1.getAddress());
      expect(pendingRewards).to.equal(0n);
    });

    it("Should emit RewardsClaimed event", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine", []);

      // Get pending rewards before claiming
      const pendingRewardsBefore = await staking.getPendingRewards(await user1.getAddress());
      
      // Claim and check event
      const tx = await staking.connect(user1).claimRewards();
      const receipt = await tx.wait();
      
      // Find the RewardsClaimed event
      const event = receipt?.logs.find(
        (log: any) => log.topics[0] === staking.interface.getEvent("RewardsClaimed").topicHash
      );
      
      expect(event).to.not.be.undefined;
      if (event) {
        const decoded = staking.interface.decodeEventLog("RewardsClaimed", event.data, event.topics);
        expect(decoded[0]).to.equal(await user1.getAddress());
        // Allow small difference due to block time (up to 1 token)
        expect(decoded[1]).to.be.closeTo(pendingRewardsBefore, ethers.parseEther("1"));
      }
    });

    it("Should revert if no rewards to claim", async function () {
      await expect(staking.connect(user1).claimRewards())
        .to.be.revertedWith("No rewards to claim");
    });
  });

  describe("Withdrawing", function () {
    it("Should allow users to withdraw staked tokens", async function () {
      const stakeAmount = ethers.parseEther("1000");
      const withdrawAmount = ethers.parseEther("500");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      await staking.connect(user1).withdraw(withdrawAmount);

      const userStake = await staking.userStakes(await user1.getAddress());
      expect(userStake.amount).to.equal(stakeAmount - withdrawAmount);
      expect(await stakingToken.balanceOf(await user1.getAddress())).to.equal(ethers.parseEther("9500"));
    });

    it("Should update rewards before withdrawing", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine", []);

      await staking.connect(user1).withdraw(ethers.parseEther("500"));

      // Rewards should have been updated
      const pendingRewards = await staking.getPendingRewards(await user1.getAddress());
      expect(pendingRewards).to.be.gt(0n);
    });

    it("Should emit Withdrawn event", async function () {
      const stakeAmount = ethers.parseEther("1000");
      const withdrawAmount = ethers.parseEther("500");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      await expect(staking.connect(user1).withdraw(withdrawAmount))
        .to.emit(staking, "Withdrawn")
        .withArgs(await user1.getAddress(), withdrawAmount);
    });

    it("Should revert if withdrawing more than staked", async function () {
      const stakeAmount = ethers.parseEther("1000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(user1).stake(stakeAmount);

      await expect(staking.connect(user1).withdraw(ethers.parseEther("2000")))
        .to.be.revertedWith("Insufficient staked balance");
    });

    it("Should revert if withdrawing zero amount", async function () {
      await expect(staking.connect(user1).withdraw(0n))
        .to.be.revertedWith("Amount must be greater than 0");
    });
  });

  describe("Multiple Users", function () {
    it("Should handle multiple users staking independently", async function () {
      const stakeAmount1 = ethers.parseEther("1000");
      const stakeAmount2 = ethers.parseEther("2000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount1);
      await stakingToken.connect(user2).approve(await staking.getAddress(), stakeAmount2);
      
      await staking.connect(user1).stake(stakeAmount1);
      await staking.connect(user2).stake(stakeAmount2);

      const user1Stake = await staking.userStakes(await user1.getAddress());
      const user2Stake = await staking.userStakes(await user2.getAddress());

      expect(user1Stake.amount).to.equal(stakeAmount1);
      expect(user2Stake.amount).to.equal(stakeAmount2);
    });

    it("Should calculate rewards independently for each user", async function () {
      const stakeAmount1 = ethers.parseEther("1000");
      const stakeAmount2 = ethers.parseEther("2000");
      
      await stakingToken.connect(user1).approve(await staking.getAddress(), stakeAmount1);
      await stakingToken.connect(user2).approve(await staking.getAddress(), stakeAmount2);
      
      // Stake both users in the same block to minimize time difference
      const tx1 = staking.connect(user1).stake(stakeAmount1);
      const tx2 = staking.connect(user2).stake(stakeAmount2);
      await Promise.all([tx1, tx2]);

      await ethers.provider.send("evm_increaseTime", [100]);
      await ethers.provider.send("evm_mine", []);

      const rewards1 = await staking.getPendingRewards(await user1.getAddress());
      const rewards2 = await staking.getPendingRewards(await user2.getAddress());

      // User2 should have approximately 2x rewards (2x stake)
      // Allow larger tolerance due to potential 1-2 second time difference
      expect(rewards2).to.be.closeTo(rewards1 * 2n, ethers.parseEther("2"));
    });
  });
});

