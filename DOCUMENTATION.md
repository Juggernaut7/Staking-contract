# ERC20 Staking & Reward System - Documentation

## Overview

This project implements a simple ERC20 staking system where users can stake STK tokens and earn RWD (Reward) tokens over time based on a time-based reward formula.

## Contracts

### 1. StakingToken (STK)
- **Purpose**: ERC20 token used for staking
- **Features**:
  - Standard ERC20 functionality
  - Mint function for creating new tokens
  - Initial supply: 1,000,000 STK tokens minted to deployer

### 2. RewardToken (RWD)
- **Purpose**: ERC20 token distributed as rewards
- **Features**:
  - Standard ERC20 functionality
  - Only the staking contract can mint new tokens
  - Initial supply: 1,000,000 RWD tokens minted to deployer

### 3. Staking Contract
- **Purpose**: Main staking contract that manages staking and rewards
- **Features**:
  - Users can stake STK tokens
  - Users earn RWD tokens based on time staked
  - Reward formula: `reward = amountStaked * rewardRate * timeElapsed`
  - Reward rate: 0.001 RWD per second per STK token staked

## Key Functions

### Staking Contract Functions

1. **`stake(uint256 amount)`**
   - Allows users to stake STK tokens
   - Updates pending rewards before staking
   - Transfers tokens from user to contract

2. **`withdraw(uint256 amount)`**
   - Allows users to withdraw staked STK tokens
   - Updates rewards before withdrawing
   - Transfers tokens back to user

3. **`claimRewards()`**
   - Claims accumulated RWD rewards
   - Mints reward tokens to user
   - Resets pending rewards to zero

4. **`getPendingRewards(address user)`**
   - View function to check pending rewards for any user
   - Calculates rewards based on current time

## Network Configuration

### Sepolia Testnet

The project is configured to deploy to Sepolia testnet with the following settings:

- **RPC URL**: Alchemy Sepolia endpoint
- **Chain ID**: 11155111
- **Etherscan**: https://sepolia.etherscan.io

## Deployment

### Prerequisites

1. **Sepolia ETH**: You need Sepolia testnet ETH to pay for gas fees
   - Get free Sepolia ETH from: https://www.alchemy.com/faucets/ethereum-sepolia

2. **Configuration**: The following are already configured in `hardhat.config.ts`:
   - Alchemy RPC URL
   - Private key
   - Etherscan API key

### Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

This will deploy:
1. StakingToken contract
2. RewardToken contract
3. Staking contract
4. Configure the staking contract in RewardToken

### Verify Contracts on Etherscan

After deployment, verify the contracts:

```bash
# Set the deployed addresses
export STAKING_TOKEN_ADDRESS=0x...
export REWARD_TOKEN_ADDRESS=0x...
export STAKING_ADDRESS=0x...

# Verify all contracts
npx hardhat run scripts/verify.ts --network sepolia
```

Or verify individually:

```bash
# Verify StakingToken
npx hardhat verify --network sepolia <STAKING_TOKEN_ADDRESS>

# Verify RewardToken
npx hardhat verify --network sepolia <REWARD_TOKEN_ADDRESS>

# Verify Staking (with constructor args)
npx hardhat verify --network sepolia <STAKING_ADDRESS> <STAKING_TOKEN_ADDRESS> <REWARD_TOKEN_ADDRESS> 1000000000000000
```

## Usage Examples

### Staking Tokens

```bash
export STAKING_TOKEN_ADDRESS=0x...
export STAKING_CONTRACT_ADDRESS=0x...
export STAKE_AMOUNT=1000000000000000000000  # 1000 tokens (18 decimals)

npx hardhat run scripts/stake.ts --network sepolia
```

### Claiming Rewards

```bash
export STAKING_CONTRACT_ADDRESS=0x...

npx hardhat run scripts/claim.ts --network sepolia
```

### Withdrawing Tokens

```bash
export STAKING_CONTRACT_ADDRESS=0x...
export WITHDRAW_AMOUNT=500000000000000000000  # 500 tokens

npx hardhat run scripts/withdraw.ts --network sepolia
```

## Testing

Run all tests:

```bash
npx hardhat test
```

Run specific test file:

```bash
npx hardhat test test/staking.test.ts
```

## Contract Addresses (Sepolia)

All contracts are deployed and live on Sepolia testnet:

| Contract | Address | Etherscan Link |
|----------|---------|----------------|
| **StakingToken** | `0x3530d812722a4aF32Ee16ACcf2037E631f8Edf8E` | [View on Etherscan](https://sepolia.etherscan.io/address/0x3530d812722a4aF32Ee16ACcf2037E631f8Edf8E) |
| **RewardToken** | `0x333510A341472338a2ecca8e1B1a00D20C6Ecb22` | [View on Etherscan](https://sepolia.etherscan.io/address/0x333510A341472338a2ecca8e1B1a00D20C6Ecb22) |
| **Staking** | `0x4e628a73911Ee3854D759B34668CD3Bb87a9fCa1` | [View on Etherscan](https://sepolia.etherscan.io/address/0x4e628a73911Ee3854D759B34668CD3Bb87a9fCa1) |

**Deployer Address**: `0xF39cE20c6A905157cF532890ed87b86f422774b7`

View all contracts on Etherscan: https://sepolia.etherscan.io

## Reward Calculation

The reward system works as follows:

- **Reward Rate**: 0.001 RWD per second per STK token staked
- **Example**: If you stake 1000 STK tokens for 100 seconds:
  - Rewards = 1000 × 0.001 × 100 = 100 RWD tokens

Rewards accumulate continuously and are calculated when:
- User stakes additional tokens
- User withdraws tokens
- User claims rewards
- `getPendingRewards()` is called

## Security Notes

1. **Private Keys**: Never commit private keys to version control
2. **Testnet Only**: These contracts are for testing on Sepolia
3. **No Reentrancy Guards**: This is a simple implementation for educational purposes
4. **Minting**: RewardToken can only be minted by the staking contract

## Project Structure

```
contracts/
  ├── StakingToken.sol    # STK token contract
  ├── RewardToken.sol     # RWD token contract
  ├── Staking.sol         # Main staking contract
  └── IRewardToken.sol    # Interface for reward token

scripts/
  ├── deploy.ts           # Deploy all contracts
  ├── stake.ts            # Stake tokens
  ├── claim.ts            # Claim rewards
  ├── withdraw.ts         # Withdraw tokens
  └── verify.ts           # Verify contracts on Etherscan

test/
  └── staking.test.ts     # Comprehensive test suite
```

## Technologies Used

- **Solidity**: ^0.8.20
- **Hardhat**: ^3.0.16
- **OpenZeppelin**: ERC20 implementation
- **Ethers.js**: ^6.14.0
- **TypeScript**: ~5.8.0

## License

MIT

