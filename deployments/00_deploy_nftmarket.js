module.exports = async ({ getNamedAccounts, deployments }) => {
    const { deploy } = deployments;
    const { deployer } = await getNamedAccounts();

    const baseURI = "https://gateway.pinata.cloud/ipfs/<TU_CID>/"; // Reemplaza con el CID de Pinata
    await deploy("NFTMarket", {
        from: deployer,
        args: [baseURI],
        log: true,
    });
};