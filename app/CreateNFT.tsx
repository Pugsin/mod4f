"use client";
import { useState } from "react";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { parseEther } from "viem";
import { useAccount } from "wagmi";
import PinataSDK from "@pinata/sdk";
import axios from "axios";

const pinata = new PinataSDK(process.env.NEXT_PUBLIC_PINATA_API_KEY, process.env.NEXT_PUBLIC_PINATA_API_SECRET);

export default function CreateNFT() {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const { writeContractAsync } = useScaffoldWriteContract("NFTMarket");
    const { address } = useAccount();

    const handleCreate = async () => {
        if (!name || !description || !imageFile || !address) {
            alert("Completa todos los campos y conecta tu billetera");
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", imageFile);
            const imageRes = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
                headers: {
                    pinata_api_key: process.env.NEXT_PUBLIC_PINATA_API_KEY,
                    pinata_secret_api_key: process.env.NEXT_PUBLIC_PINATA_API_SECRET,
                },
            });
            const imageUrl = `https://gateway.pinata.cloud/ipfs/${imageRes.data.IpfsHash}`;

            const metadata = { name, description, image: imageUrl, attributes: [{ trait_type: "Creado por", value: address }] };
            const metadataRes = await pinata.pinJSONToIPFS(metadata);
            const tokenURI = `https://gateway.pinata.cloud/ipfs/${metadataRes.IpfsHash}`;

            await writeContractAsync({
                functionName: "mintNFT",
                args: [address, tokenURI],
                value: parseEther("0.01"),
            });
            alert("¡NFT creado y acuñado!");
            setName("");
            setDescription("");
            setImageFile(null);
        } catch (e) {
            console.error("Error creando NFT:", e);
            alert("Error al crear el NFT");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-4xl font-bold mb-6 text-center">Crear NFT</h1>
            <div className="card bg-base-100 shadow-2xl max-w-md mx-auto">
                <div className="card-body">
                    <div className="form-control">
                        <label className="label"><span className="label-text">Nombre</span></label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input input-bordered" />
                    </div>
                    <div className="form-control">
                        <label className="label"><span className="label-text">Descripción</span></label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="textarea textarea-bordered" />
                    </div>
                    <div className="form-control">
                        <label className="label"><span className="label-text">Imagen</span></label>
                        <input type="file" onChange={(e) => setImageFile(e.target.files[0])} className="file-input file-input-bordered" />
                    </div>
                    <button onClick={handleCreate} className={`btn btn-primary mt-4 ${loading ? "loading" : ""}`} disabled={loading}>
                        {loading ? "Creando..." : "Crear y Acuñar"}
                    </button>
                </div>
            </div>
        </div>
    );
}