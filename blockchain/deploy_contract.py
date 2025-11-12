"""
Compile and deploy the AuditLog contract to an EVM network (e.g., Ganache).

Env:
- WEB3_HTTP: RPC endpoint, default http://127.0.0.1:8545
- BLOCKCHAIN_PRIVATE_KEY: private key for deployment account

Usage:
  python -m blockchain.deploy_contract
Outputs contract address and writes blockchain/contract.json with address + abi.
"""

import json
import os
import logging
from web3 import Web3
from eth_account import Account
from solcx import compile_standard, install_solc

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

CONTRACT_PATH = os.path.join(os.path.dirname(__file__), 'AuditLog.sol')
ARTIFACT_PATH = os.path.join(os.path.dirname(__file__), 'contract.json')


def compile_contract() -> dict:
    with open(CONTRACT_PATH, 'r', encoding='utf-8') as f:
        source = f.read()
    install_solc('0.8.20')
    compiled = compile_standard(
        {
            "language": "Solidity",
            "sources": {"AuditLog.sol": {"content": source}},
            "settings": {
                "optimizer": {"enabled": True, "runs": 200},
                "outputSelection": {"*": {"*": ["abi", "evm.bytecode"]}}
            },
        },
        solc_version='0.8.20'
    )
    contract_interface = compiled['contracts']['AuditLog.sol']['AuditLog']
    return contract_interface


def deploy():
    provider = os.getenv('WEB3_HTTP', 'http://127.0.0.1:8545')
    priv = os.getenv('BLOCKCHAIN_PRIVATE_KEY')

    w3 = Web3(Web3.HTTPProvider(provider))
    if not w3.is_connected():
        raise SystemExit(f'Failed to connect to provider {provider}')

    acct = Account.from_key(priv) if priv else None

    contract_interface = compile_contract()
    abi = contract_interface['abi']
    bytecode = contract_interface['evm']['bytecode']['object']

    AuditLog = w3.eth.contract(abi=abi, bytecode=bytecode)
    if acct is not None:
        tx = AuditLog.constructor().build_transaction({
            'from': acct.address,
            'nonce': w3.eth.get_transaction_count(acct.address),
            'gas': 2_000_00,
            'maxFeePerGas': w3.to_wei('2', 'gwei'),
            'maxPriorityFeePerGas': w3.to_wei('1', 'gwei'),
            'chainId': w3.eth.chain_id,
        })
        signed = acct.sign_transaction(tx)
        tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
    else:
        # Fallback: use unlocked node account (Ganache)
        from_addr = w3.eth.accounts[0]
        tx_hash = AuditLog.constructor().transact({
            'from': from_addr,
            'gas': 2_000_00,
        })
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    address = receipt.contractAddress

    artifact = {'address': address, 'abi': abi}
    with open(ARTIFACT_PATH, 'w', encoding='utf-8') as f:
        json.dump(artifact, f)

    logger.info(f"Deployed AuditLog at {address}, tx={w3.to_hex(tx_hash)}")
    return address


if __name__ == '__main__':
    deploy()
