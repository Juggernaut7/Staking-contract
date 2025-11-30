// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IRewardToken
 * @dev Interface for RewardToken minting
 */
interface IRewardToken {
    function mint(address to, uint256 amount) external;
}

