const dbConfig = require('../../config/db');
const schema = require('skygeni-schema');
const knex = schema.getKnex(dbConfig)
const puppeteer = require('puppeteer')

export const getAllFields = (log: any, schema: any, table: string) => {
  table = table.toLocaleUpperCase()
  log.info('getAllFields - table:', table)
  return Object.keys(schema.tables[table].fields)
}

export const getFieldInfo = (log: any, schema: any, field: string, table: string) => {
  //log.info(`getFieldInfo:`, `${customer.schema}.${table}.${field}`)
  table = table.toLocaleUpperCase()
  if (schema.tables[table].fields[field]) {
    return schema.tables[table].fields[field]
  }
  throw Error('getFieldInfo: should not get here')
}

export const getDDLFunction = (log: any, allFields: any, schema: any, table: string) => {
  //log.info(`getDDLFunction:`, `${customer.schema}.${table}`)
  return (knexTable: any) => {
    for (const field of allFields) {
      const {type, name, index, defaultTo} = getFieldInfo(log, schema, field, table)
      if (index) {
        knexTable.index([name], `${name}_idx`)
      }
      if (type.startsWith('string')) {
        const parts: string[] = type.split(':')
        if (parts[1]) {
          if (parts[1].toLowerCase() === 'max') {
            knexTable.text(name)
          } else {
            const length = parseInt(parts[1])
            knexTable.string(name, length)
          }
        } else {
          knexTable.string(name)
        }
      }
      else if (type.startsWith('identity')) {
        knexTable.increments(name);
      }
      else if (type.startsWith('int')) {
        knexTable.integer(name)
      }
      else if (type.startsWith('datetime')) {
        if (defaultTo && defaultTo === 'knex.fn.now()') {
          knexTable.datetime(name).defaultTo(knex.fn.now());
        } else {
          knexTable.datetime(name)
        }
      }
      else if (type.startsWith('date')) {
        knexTable.date(name)
      }
      else if (type.startsWith('boolean')) {
        knexTable.boolean(name)
      }
      else if (type.startsWith('decimal')) {
        const parts = type.split(':')
        if (parts[1] && parts[2]) {
          const precision = parseInt(parts[1])
          const scale = parseInt(parts[2])
          knexTable.decimal(name, precision, scale)
        } else {
          knexTable.decimal(name)
        }
      }
      else if (type.startsWith('float')) {
        const parts = type.split(':')
        if (parts[1] && parts[2]) {
          const precision = parseInt(parts[1])
          const scale = parseInt(parts[2])
          knexTable.float(name, precision, scale)
        } else {
          knexTable.float(name)
        }
      } else {
        throw Error('getDDLFunction: should not get here')
      }
    }
  }
}

export const createTable = async (log: any, tableName: string, schemaName: string, ddlFunc: any) => {
  const tableExists = await knex.mssql_tableExists(schemaName, tableName)
  //log.info(`createTable.tableExists[${schemaName}.${tableName}]:`, tableExists)
  if (!tableExists) {
    log.info('creating table:', `${schemaName}.${tableName}`)
    const result = await knex.schema.withSchema(schemaName).createTable(tableName, ddlFunc)
    //log.info('createTable result:', result)
    log.info('table created successfully:', `${schemaName}.${tableName}`)
  }
}

export const createTableIfNotExists = async (log: any, table: string, schemaName: string) => {
  log.info('createTableIfNotExists:', table)
  table = table.toLocaleUpperCase()
  const allFields = getAllFields(log, schema, table)
  const ddlFunc = getDDLFunction(log, allFields, schema, table)
  const tableName = schema.tables[table].name
  log.info('createTableIfNotExists:', tableName)
  await createTable(log, tableName, schemaName, ddlFunc)
  return {tableName, schemaName}
}

const killBrowser = (process: any, retries=5) => {
  if (retries === 0) {
    return // exit condition
  }
  if (process && process.pid && process.kill && !process.killed) {
    setTimeout(() => {
      console.log(`BROWSER Process Id: ${process.pid}, KILLING IT! retries:`, retries);
      if (!process.kill('SIGKILL')) {
        retries--
        killBrowser(retries)
      }
    }, 200);
  }
}

const loginCss: any = {
  emailInput: 'input[name=email]',
  passwordInput: 'input[name=password]',
  submitButton: 'button[type=submit]'
}

export const closeBrowser = async (browser: any) => {
  await browser.close();
  killBrowser(browser.process())
}

export const loginToSkygeni = async (log: any, config: any, headless: boolean = true) => {
  const {username, password, loginUrl} = config
  log.info('loginToSkygeni -', {username, password})
  const args = ['--no-sandbox'];
  const browser = await puppeteer.launch({args, headless, resolution: '2560x1440'});
  const pages = await browser.pages()
  const page = pages[0]
  log.info('loginToSkygeni - page.goto:', loginUrl)
  await page.goto(loginUrl, {waituntil: 'domcontentloaded'})
  //log.info('loginToSkygeni - waitForSelector:', loginCss.emailInput)
  await page.waitForSelector(loginCss.emailInput)
  //log.info('loginToSkygeni - waitForSelector:', loginCss.passwordInput)
  await page.waitForSelector(loginCss.passwordInput)
  //log.info('loginToSkygeni - waitForSelector:', loginCss.submitButton)
  await page.waitForSelector(loginCss.submitButton)
  await page.type(loginCss.emailInput, username);
  await page.type(loginCss.passwordInput, password);
  //log.info('loginToSkygeni - waitForSelector:', `${loginCss.submitButton}:not([disabled])`)
  await page.waitForSelector(`${loginCss.submitButton}:not([disabled])`);
  log.info('loginToSkygeni - click:', loginCss.submitButton)
  await page.click(loginCss.submitButton);
  log.info('loginToSkygeni - page.waitForNavigation()')
  await page.waitForNavigation();
  await page.setViewport({ width: 1366, height: 768});
  return {page, browser}
}

export { knex, schema }
