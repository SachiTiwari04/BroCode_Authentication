// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AuditLog
 * @notice Minimal on-chain audit anchor contract. Stores no PII or raw features.
 *         Emits events when an anchor (bytes32) is recorded.
 */
contract AuditLog {
    event AnchorRecorded(address indexed sender, bytes32 indexed anchorHash, uint256 timestamp);

    function recordAnchor(bytes32 anchorHash) external {
        emit AnchorRecorded(msg.sender, anchorHash, block.timestamp);
    }
}
