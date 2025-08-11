"use client";
import { useEffect, useState } from "react";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { parseEther } from "viem";
import { useAccount } from "wagmi";

export default function NFTMarketplace() {
    const { address } = useAccount();
    const [nftsForSale, setNftsForSale] = useState([]);
    const { data: totalSupply } = useScaffoldReadContract({
        contractName: "NFTMarket",
        functionName: "_tokenIdCounter",
    });
    const { writeContractAsync } = useScaffoldWriteContract("NFTMarket");

    useEffect(() => {
        async function fetchNftsForSale() {
            if (!totalSupply) return;
            const nfts = [];
            for (let i = 1; i <= Number(totalSupply); i++) {
                const { data: price } = await useScaffoldReadContract({
                    contractName: "NFTMarket",
                    functionName: "tokenPrices",
                    args: [BigInt(i)],
                });
                if (price > 0) {
                    const { data: tokenURI } = await useScaffoldReadContract({
                        contractName: "NFTMarket",
                        functionName: "tokenURI",
                        args: [BigInt(i)],
                    });
                    try {
                        const response = await fetch(tokenURI);
                        const metadata = await response.json();
                        nfts.push({ tokenId: i, price: Number(price) / 1e18, metadata });
                    } catch (e) {
                        console.error(`Error fetching metadata for token ${i}:`, e);
                    }
                }
            }
            setNftsForSale(nfts);
        }
        fetchNftsForSale();
    }, [totalSupply]);

    const handleBuy = async (tokenId, price) => {
        try {
            await writeContractAsync({
                functionName: "buyNFT",
                args: [BigInt(tokenId)],
                value: parseEther(price.toString()),
            });
            alert("¡NFT comprado!");
        } catch (e) {
            console.error("Error comprando NFT:", e);
            alert("Error al comprar");
        }
    };

    const handleListForSale = async (tokenId) => {
        const price = prompt("Ingresa el precio en ETH:");
        if (!price || isNaN(price) || price <= 0) {
            alert("Ingresa un precio válido");
            return;
        }
        try {
            await writeContractAsync({
                functionName: "listForSale",
                args: [BigInt(tokenId), parseEther(price)],
            });
            alert("¡NFT listado para la venta!");
        } catch (e) {
            console.error("Error listando NFT:", e);
            alert("Error al listar");
        }
    };

    return (
        <div className="container mx-auto p-6">
            <h2 className="text-3xl font-bold mb-6 text-center">Marketplace de NFTs</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {nftsForSale.length === 0 ? (
                    <p className="text-center">No hay NFTs en venta.</p>
                ) : (
                    nftsForSale.map((nft) => (
                        <div key={nft.tokenId} className="card bg-base-100 shadow-xl">
                            <figure>
                                <img src={nft.metadata.image} alt={nft.metadata.name} className="w-full h-48 object-cover" />
                            </figure>
                            <div className="card-body">
                                <h3 className="card-title">{nft.metadata.name}</h3>
                                <p>{nft.metadata.description}</p>
                                <p>Precio: {nft.price} ETH</p>
                                <button onClick={() => handleBuy(nft.tokenId, nft.price)} className="btn btn-primary">
                                    Comprar
                                </button>
                                {nft.metadata.attributes[0].value === address && (
                                    <button onClick={() => handleListForSale(nft.tokenId)} className="btn btn-secondary mt-2">
                                        Listar para la venta
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}