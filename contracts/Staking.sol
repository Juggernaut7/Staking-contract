// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./IRewardToken.sol";

/**
 * @title Staking
 * @dev Simple staking contract that rewards users with RWD tokens for staking STK tokens
 */
contract Staking {
    // Token interfaces
    IERC20 public stakingToken;
    IRewardToken public rewardToken;

    // Reward rate: tokens per second per token staked (scaled by 1e18)
    uint256 public rewardRate; // e.g., 1e15 = 0.001 tokens per second per token staked

    // User staking data
    struct UserStake {
        uint256 amount;        // Amount of tokens staked
        uint256 lastUpdateTime; // Last time rewards were calculated
        uint256 pendingRewards; // Accumulated pending rewards
    }

    mapping(address => UserStake) public userStakes;

    // Events
    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);

    /**
     * @dev Constructor
     * @param _stakingToken Address of the staking token (STK)
     * @param _rewardToken Address of the reward token (RWD)
     * @param _rewardRate Reward rate per second per token (scaled by 1e18)
     */
    constructor(address _stakingToken, address _rewardToken, uint256 _rewardRate) {
        stakingToken = IERC20(_stakingToken);
        rewardToken = IRewardToken(_rewardToken);
        rewardRate = _rewardRate;
    }

    /**
     * @dev Calculate pending rewards for a user
     * @param user Address of the user
     * @return Pending reward amount
     */
    function getPendingRewards(address user) public view returns (uint256) {
        UserStake memory userStake = userStakes[user];
        
        if (userStake.amount == 0 || userStake.lastUpdateTime == 0) {
            return userStake.pendingRewards;
        }

        uint256 timeElapsed = block.timestamp - userStake.lastUpdateTime;
        uint256 newRewards = (userStake.amount * rewardRate * timeElapsed) / 1e18;
        
        return userStake.pendingRewards + newRewards;
    }

    /**
     * @dev Update user's reward balance
     * @param user Address of the user
     */
    function _updateRewards(address user) internal {
        UserStake storage userStake = userStakes[user];
        
        if (userStake.amount > 0 && userStake.lastUpdateTime > 0) {
            uint256 timeElapsed = block.timestamp - userStake.lastUpdateTime;
            uint256 newRewards = (userStake.amount * rewardRate * timeElapsed) / 1e18;
            userStake.pendingRewards += newRewards;
        }
        
        userStake.lastUpdateTime = block.timestamp;
    }

    /**
     * @dev Stake tokens
     * @param amount Amount of tokens to stake
     */
    function stake(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        
        // Update existing rewards before staking
        _updateRewards(msg.sender);
        
        // Transfer tokens from user to contract
        require(stakingToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        // Update user stake
        UserStake storage userStake = userStakes[msg.sender];
        userStake.amount += amount;
        
        // If first time staking, set lastUpdateTime
        if (userStake.lastUpdateTime == 0) {
            userStake.lastUpdateTime = block.timestamp;
        }
        
        emit Staked(msg.sender, amount);
    }

    /**
     * @dev Withdraw staked tokens
     * @param amount Amount of tokens to withdraw
     */
    function withdraw(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        
        UserStake storage userStake = userStakes[msg.sender];
        require(userStake.amount >= amount, "Insufficient staked balance");
        
        // Update rewards before withdrawing
        _updateRewards(msg.sender);
        
        // Update stake amount
        userStake.amount -= amount;
        
        // Transfer tokens back to user
        require(stakingToken.transfer(msg.sender, amount), "Transfer failed");
        
        emit Withdrawn(msg.sender, amount);
    }

    /**
     * @dev Claim accumulated rewards
     */
    function claimRewards() external {
        // Update rewards
        _updateRewards(msg.sender);
        
        UserStake storage userStake = userStakes[msg.sender];
        uint256 rewards = userStake.pendingRewards;
        
        require(rewards > 0, "No rewards to claim");
        
        // Reset pending rewards
        userStake.pendingRewards = 0;
        
        // Mint reward tokens to user
        rewardToken.mint(msg.sender, rewards);
        
        emit RewardsClaimed(msg.sender, rewards);
    }
}

