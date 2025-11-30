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

### RewardToken (RWD)
ERC20 token distributed as rewards. Only staking contract can mint.

### Staking Contract
Main contract that:
- Manages user stakes
- Calculates time-based rewards
- Distributes RWD tokens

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
