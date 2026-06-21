const { DefaultAzureCredential } = require("@azure/identity");
const { SecretClient } = require("@azure/keyvault-secrets");
async function getSecretFromKeyVault(infos) {
  // Replace with your key vault URL, e.g., "https://<YourKeyVaultName>.vault.azure.net"
  const keyVaultUrl = "https://skygeni-key-vault.vault.azure.net/";
  // Using DefaultAzureCredential which will work in a wide range of scenarios including local development and deployment to Azure
  const credential = new DefaultAzureCredential();
  // Create a SecretClient that will authenticate through AAD and interact with the KeyVault
  const client = new SecretClient(keyVaultUrl, credential);
  const result = await Promise.all(
    infos.map(async (it) => {
      const res = await client.getSecret(it.key);
      return {
        key: res.name,
        val: res.value,
      };
    })
  );
  const resultObj = result.reduce((acc, val) => {
    acc[val.key] = val.val;
    return acc;
  }, {});
  // const secret = await client.getSecret(secretName);
  return resultObj;
}
module.exports = { getSecretFromKeyVault };