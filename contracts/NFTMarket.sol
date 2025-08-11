// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NFTMarket is ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;
    uint256 public mintPrice = 0.01 ether;
    mapping(uint256 => uint256) public tokenPrices; // tokenId => precio
    string private _baseTokenURI;

    constructor(string memory baseURI) ERC721("MyNFT", "MNFT") Ownable(msg.sender) {
        _baseTokenURI = baseURI;
    }

    // Acuñar NFT con URI dinámica
    function mintNFT(address to, string memory uri) public payable {
        require(msg.value >= mintPrice, "Insufficient payment");
        _tokenIdCounter++;
        uint256 tokenId = _tokenIdCounter;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    // Listar NFT para la venta
    function listForSale(uint256 tokenId, uint256 price) public {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(price > 0, "Price must be > 0");
        tokenPrices[tokenId] = price;
        approve(address(this), tokenId);
    }

    // Comprar NFT
    function buyNFT(uint256 tokenId) public payable {
        uint256 price = tokenPrices[tokenId];
        require(price > 0, "Not for sale");
        require(msg.value >= price, "Insufficient payment");
        address seller = ownerOf(tokenId);
        tokenPrices[tokenId] = 0;
        _transfer(seller, msg.sender, tokenId);
        payable(seller).transfer(price);
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }
    }

    // Requerido por ERC721URIStorage
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    // Requerido por ERC721URIStorage
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function setBaseURI(string memory baseURI) public onlyOwner {
        _baseTokenURI = baseURI;
    }

    function withdraw() public onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }

    // Requerido por ERC721URIStorage
    function supportsInterface(bytes4 interfaceId) public view override returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}