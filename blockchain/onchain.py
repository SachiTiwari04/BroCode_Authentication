"""
On-chain anchoring utilities for BroCode add-ons using web3.py.

Functions:
- compute_anchor(user_id, request_id, fusion_score, timestamp, nonce) -> bytes
- record_anchor(anchor_bytes: bytes, chain: str = 'ganache') -> tx_hash (hex string)

Requires blockchain/contract.json produced by deploy_contract.py or env CONTRACT_ADDRESS.
Env:
  WEB3_HTTP (default http://127.0.0.1:8545)
  BLOCKCHAIN_PRIVATE_KEY (for signing)
"""

import os
import json
import hashlib
import logging
from typing import Optional
from web3 import Web3
from eth_account import Account

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ARTIFACT_PATH = os.path.join(os.path.dirname(__file__), 'contract.json')


def compute_anchor(user_id: str, request_id: str, fusion_score: float, timestamp: str, nonce: str) -> bytes:
    payload = f"{user_id}|{request_id}|{fusion_score}|{timestamp}|{nonce}".encode('utf-8')
    return hashlib.sha256(payload).digest()


def _load_contract(w3: Web3):
    address = os.getenv('CONTRACT_ADDRESS')
    if os.path.exists(ARTIFACT_PATH):
        with open(ARTIFACT_PATH, 'r', encoding='utf-8') as f:
            artifact = json.load(f)
        abi = artifact['abi']
        if not address:
            address = artifact['address']
    else:
        raise RuntimeError("Contract artifact not found. Deploy first or set CONTRACT_ADDRESS")
    return w3.eth.contract(address=Web3.to_checksum_address(address), abi=abi)


def record_anchor(anchor_bytes: bytes, chain: str = 'ganache') -> str:
    provider = os.getenv('WEB3_HTTP', 'http://127.0.0.1:8545')
    priv = os.getenv('BLOCKCHAIN_PRIVATE_KEY')

    w3 = Web3(Web3.HTTPProvider(provider))
    if not w3.is_connected():
        raise RuntimeError(f'web3 provider not reachable: {provider}')

    contract = _load_contract(w3)

    if priv:
        acct = Account.from_key(priv)
        tx = contract.functions.recordAnchor(anchor_bytes).build_transaction({
            'from': acct.address,
            'nonce': w3.eth.get_transaction_count(acct.address),
            'gas': 200000,
            'maxFeePerGas': getattr(w3, 'to_wei', Web3.to_wei)('2', 'gwei'),
            'maxPriorityFeePerGas': getattr(w3, 'to_wei', Web3.to_wei)('1', 'gwei'),
            'chainId': w3.eth.chain_id,
        })
        signed = acct.sign_transaction(tx)
        tx_hash = w3.eth.send_raw_transaction(signed.rawTransaction)
        return w3.to_hex(tx_hash)
    else:
        # Fallback: unlocked account (Ganache default)
        from_addr = w3.eth.accounts[0]
        tx_hash = contract.functions.recordAnchor(anchor_bytes).transact({'from': from_addr, 'gas': 200000})
        return w3.to_hex(tx_hash)
