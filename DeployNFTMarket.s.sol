// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../contracts/NFTMarket.sol";

contract DeployNFTMarket is Script {
    function run() external {
        vm.startBroadcast();
        string memory baseURI = "https://gateway.pinata.cloud/ipfs/<TU_CID>/"; // Reemplaza con tu CID
        new NFTMarket(baseURI);
        vm.stopBroadcast();
    }
}