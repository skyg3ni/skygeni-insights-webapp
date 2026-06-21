const { getSecretFromKeyVault } = require('./getSecretFromKeyVault')
const fs = require('fs')

const DB_KEYS_MAP = {
  'DIGGING-DB-USER': 'user',
  'DIGGING-DB-PASSWORD': 'password',
  'DIGGING-DB-NAME': 'database',
  'DIGGING-DB-HOST': 'host',
}

const injectDbConfig = async () => {
  const keyVaultArg = Object.keys(DB_KEYS_MAP).map(k => ({key: k}))
  const secrets = await getSecretFromKeyVault(keyVaultArg)
  const dbConfig = {}
  for (const key of Object.keys(DB_KEYS_MAP)) {
    dbConfig[DB_KEYS_MAP[key]] = secrets[key]
  }
  
  const data = `
module.exports = ${JSON.stringify(dbConfig)} 
`
  fs.writeFileSync('config/db.js', data)
}

module.exports = { injectDbConfig };
