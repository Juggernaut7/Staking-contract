// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title RewardToken
 * @dev ERC20 token used for rewards
 */
contract RewardToken is ERC20 {
    address public stakingContract;

    constructor() ERC20("Reward Token", "RWD") {
        // Mint initial supply to deployer
        _mint(msg.sender, 1000000 * 10**decimals());
    }

    /**
     * @dev Set the staking contract address (can only be set once)
     * @param _stakingContract Address of the staking contract
     */
    function setStakingContract(address _stakingContract) external {
        require(stakingContract == address(0), "Staking contract already set");
        stakingContract = _stakingContract;
    }

    /**
     * @dev Mint new tokens (only staking contract can mint)
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint
     */
    function mint(address to, uint256 amount) external {
        require(msg.sender == stakingContract, "Only staking contract can mint");
        _mint(to, amount);
    }
}

