const knexStringcase = require('knex-stringcase');
const log4js = require('log4js');
const log = log4js.getLogger('system');
log.level = "debug";

const getKnexConfig = ({
  user,
  password,
  host,
  database
}) => knexStringcase({
  client: 'mssql',
  connection: {
    encrypt: true,
    host,
    user,
    password,
    database,
    timezone: 'UTC',
    dateStrings: true,
    connectionTimeout: 30000,
    requestTimeout: 60000,
  },
  connectionTimeout: 30000,
  useNullAsDefault: true,
  pool: { min: 0, max: 200 }
})

const tables = require('./tables')

const mssql_tableExists = async (knex, schemaName, tableName) => {
  const rawQuery = `SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=? AND TABLE_NAME=?`
  const result = await knex.raw(rawQuery, [schemaName, tableName])
  if (result && result.length > 0) {
    return true
  } else {
    return false
  }
}

const getKnex = (dbConfig) => {
  const knex = require('./src/getKnex')(getKnexConfig(dbConfig), log)
  knex.mssql_tableExists = mssql_tableExists.bind(null, knex)
  return knex
}

/**
 * Connection objects for various environments.
 */
module.exports = {
  getKnex,
  tables
};
