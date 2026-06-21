const schema = require('../knexfile');
const { program } = require('commander');
const config = require('../../config/db')
const knex = schema.getKnex(config);

String.prototype.replaceAll = function(search, replacement) {
  var target = this;
  return target.replace(new RegExp(search, 'g'), replacement);
};

program
  .name('generate-fields')
  .description('generate (json) fields schema based on an existing table')
  .requiredOption('-t, --table <table>', 'table to use to generate fields')
  .requiredOption('-s, --schema <schema>', 'schema to use to generate fields');

program.parse();

const getSql = (table, schema) => {
  return `
  SELECT
    COLUMN_NAME,
    DATA_TYPE,
    CHARACTER_MAXIMUM_LENGTH,
    NUMERIC_PRECISION,
    NUMERIC_SCALE
  FROM
      INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_NAME='${table}' AND TABLE_SCHEMA='${schema}'
    `
}

const getField = ({
  COLUMN_NAME,
  DATA_TYPE,
  CHARACTER_MAXIMUM_LENGTH,
  NUMERIC_PRECISION,
  NUMERIC_SCALE
}) => {
  if (DATA_TYPE === 'nvarchar' || DATA_TYPE === 'varchar') {
    return {name: COLUMN_NAME, type: `string:${CHARACTER_MAXIMUM_LENGTH}`}
  }
  if (DATA_TYPE === 'datetime2') {
    return {name: COLUMN_NAME, type: 'datetime'}
  }
  if (DATA_TYPE === 'date') {
    return {name: COLUMN_NAME, type: 'date'}
  }
  if (DATA_TYPE === 'float') {
    const type = `float:${NUMERIC_PRECISION}:${NUMERIC_SCALE}`.replaceAll(':null', '')
    return {name: COLUMN_NAME, type}
  }
  if (DATA_TYPE === 'decimal') {
    const type = `decimal:${NUMERIC_PRECISION}:${NUMERIC_SCALE}`.replaceAll(':null', '')
    return {name: COLUMN_NAME, type}
  }
  if (DATA_TYPE === 'int') {
    return {name: COLUMN_NAME, type: 'int'}
  }
  if (DATA_TYPE === 'bit') {
    return {name: COLUMN_NAME, type: 'boolean'}
  }
  throw Error(`no matching DATA_TYPE for: ${DATA_TYPE}`)
}

;(async () => {

  const {table, schema} = program.opts();
  const sql = getSql(table, schema);
  console.log('exec sql:')
  console.log(sql)
  const results = await knex.raw(sql)
  const fields = results.map(data => getField(data))

  const output = fields.reduce((acc, val) => {
    acc[val.name] = val
    return acc
  }, {})
  
  console.log(output)

  process.exit(0);

})()
  .catch(err => {
    console.log(err);
    process.exit(1);
  });