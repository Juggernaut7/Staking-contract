# ERC20 Staking & Reward System

A simple and clean ERC20 staking system built with Solidity and Hardhat. Users can stake STK tokens and earn RWD (Reward) tokens over time.

## Quick Start

### Install Dependencies

```bash
npm install
```

### Run Tests

```bash
npx hardhat test
```

### Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

### Verify on Etherscan

```bash
npx hardhat run scripts/verify.ts --network sepolia
```

## Features

- ✅ Two ERC20 tokens (StakingToken & RewardToken)
- ✅ Time-based reward calculation
- ✅ Stake, withdraw, and claim rewards
- ✅ Comprehensive test suite
- ✅ Deployment and verification scripts
- ✅ Etherscan integration

## Documentation

See [DOCUMENTATION.md](./DOCUMENTATION.md) for detailed information about:
- Contract architecture
- Function descriptions
- Deployment instructions
- Usage examples
- Reward calculation

## Contract Overview

### StakingToken (STK)
ERC20 token used for staking. Includes mint function for testing.

**Sepolia Address**: [0x3530d812722a4aF32Ee16ACcf2037E631f8Edf8E](https://sepolia.etherscan.io/address/0x3530d812722a4aF32Ee16ACcf2037E631f8Edf8E)

### RewardToken (RWD)
ERC20 token distributed as rewards. Only staking contract can mint.

**Sepolia Address**: [0x333510A341472338a2ecca8e1B1a00D20C6Ecb22](https://sepolia.etherscan.io/address/0x333510A341472338a2ecca8e1B1a00D20C6Ecb22)

### Staking Contract
Main contract that:
- Manages user stakes
- Calculates time-based rewards
- Distributes RWD tokens

**Sepolia Address**: [0x4e628a73911Ee3854D759B34668CD3Bb87a9fCa1](https://sepolia.etherscan.io/address/0x4e628a73911Ee3854D759B34668CD3Bb87a9fCa1)

**Reward Formula**: `reward = amountStaked × rewardRate × timeElapsed`

**Reward Rate**: 0.001 RWD per second per STK token staked

## Scripts

- `deploy.ts` - Deploy all contracts
- `stake.ts` - Stake tokens
- `claim.ts` - Claim rewards
- `withdraw.ts` - Withdraw staked tokens
- `verify.ts` - Verify contracts on Etherscan

## Network Configuration

The project is configured for **Sepolia testnet**:
- Alchemy RPC endpoint
- Etherscan verification
- All keys configured in `hardhat.config.ts`

## Deployed Contracts (Sepolia)

All contracts are deployed and verified on Sepolia testnet:

| Contract | Address | Etherscan |
|----------|---------|-----------|
| **StakingToken** | `0x3530d812722a4aF32Ee16ACcf2037E631f8Edf8E` | [View](https://sepolia.etherscan.io/address/0x3530d812722a4aF32Ee16ACcf2037E631f8Edf8E) |
| **RewardToken** | `0x333510A341472338a2ecca8e1B1a00D20C6Ecb22` | [View](https://sepolia.etherscan.io/address/0x333510A341472338a2ecca8e1B1a00D20C6Ecb22) |
| **Staking** | `0x4e628a73911Ee3854D759B34668CD3Bb87a9fCa1` | [View](https://sepolia.etherscan.io/address/0x4e628a73911Ee3854D759B34668CD3Bb87a9fCa1) |

**Deployer Address**: `0xF39cE20c6A905157cF532890ed87b86f422774b7`

## Testing

Comprehensive test suite covers:
- Contract deployment
- Staking functionality
- Reward calculations
- Claiming rewards
- Withdrawing tokens
- Multiple users

Run tests:
```bash
npx hardhat test
```

## License

MIT
