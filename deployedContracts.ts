const deployedContracts = {
  31337: {
    NFTMarket: {
      address: "0x5FbDB2315678afecb367f032d93F642f64180aa3", // Reemplaza con la dirección de tu contrato
      abi: [{"type":"function","name":"IS_SCRIPT","inputs":[],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"run","inputs":[],"outputs":[],"stateMutability":"nonpayable"}],
    },
  },
};
export default deployedContracts;