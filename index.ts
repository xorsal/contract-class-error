#!/usr/bin/env node

import {
  AztecAddress,
  Fr,
  createAztecNodeClient,
  getContractClassFromArtifact,
  getContractInstanceFromInstantiationParams,
} from '@aztec/aztec.js';
import { getDefaultInitializer } from '@aztec/stdlib/abi';
import { getPXEServiceConfig } from '@aztec/pxe/config';
import { createPXEService } from '@aztec/pxe/client/lazy';
// import { DripperContractArtifact } from './src/artifacts/Dripper.js';
import { DripperContractArtifact } from '@defi-wonderland/aztec-standards/current/artifacts/Dripper.js';
import { createStore } from '@aztec/kv-store/lmdb';
import assert from 'assert';

const NODE_URL = process.env.AZTEC_NODE_URL || 'https://aztec-alpha-testnet-fullnode.zkv.xyz';

async function main() {

  // Initialize PXE
  const aztecNode = await createAztecNodeClient(NODE_URL);
  const config = getPXEServiceConfig();
  config.l1Contracts = await aztecNode.getL1ContractAddresses();
  config.proverEnabled = true;
  const store = await createStore('pxe', {
    dataDirectory: 'test-store',
    dataStoreMapSizeKB: 1e6,
  });
  const pxe = await createPXEService(aztecNode, config, {
    store
  });

  const dripperContractAddress = '0x14926e4b3e62d22524b1fa622affc9defe711baecd6878d296fe875f4a09870d'
  const tokenContractAddress = '0x12109f39fe6912aa596496dded3f1094446dae6615767392b1414dbd69f92063'

  try {
    const instance = await aztecNode.getContract(AztecAddress.fromString(dripperContractAddress));
    if (!instance) throw new Error('Dripper contract not found');

    await pxe.registerContract({
      instance,
      artifact: DripperContractArtifact,
    });

    assert(false, 'First registration should have failed: this should not happen');
  } catch (error) {
    console.error('Registration failed as expected', error.message);
  }

  try {
    // const contractClass = await getContractClassFromArtifact(DripperContractArtifact)
    // console.log(contractClass.id.toString())
    const instance = await aztecNode.getContract(AztecAddress.fromString(dripperContractAddress));
    if (!instance) throw new Error('Dripper contract not found');
    await pxe.registerContract({
      instance,
      artifact: DripperContractArtifact,
    });
    console.log('Registration succeeded');
  } catch (error) {
    console.error('Registration failed', error.message);
    assert(false, 'Second registration should have succeded: this should not happen');
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
})
