import { knex, schema, createTableIfNotExists } from './common'
import { loginToSkygeni, closeBrowser } from '../utils/common'
import assert from 'assert'
import { sleep } from '../utils/system';

const contentTableName = schema.tables.EMAIL_CONTENT.name
const notificationTableName = schema.tables.EMAIL_NOTIFICATION.name
const customerTableName = schema.tables.EMAIL_CUSTOMER.name

export const readEmailCustomers = async (log: any) => {
  const tableExists = await knex.mssql_tableExists('dbo', customerTableName)
  log.info(`table [${customerTableName}] exists:`, tableExists)
  if (!tableExists) {
    await createTableIfNotExists(log, 'EMAIL_CUSTOMER', 'dbo')
    const CUSTOMERS_SEED = require('../../config/customers/customers-seed.json')
    console.log('CUSTOMERS_SEED:', CUSTOMERS_SEED)
    await knex(customerTableName).withSchema('dbo').insert(CUSTOMERS_SEED)
  }
  const results = await knex(customerTableName).withSchema('dbo').select()
  return results
}

export const createEmailContent = async (log: any, content: any, customer: any) => {

  log.info('createEmailContent:', { content, customer })

  const schemaName = customer.schema

  await createTableIfNotExists(log, 'EMAIL_CONTENT', customer.schema)

  const result = await knex(contentTableName).withSchema(schemaName).insert(content).returning('id')

  assert(result.length === 1, 'email content not saved')

  return result[0].id

}

export const createEmailNotification = async (log: any, notification: any, customer: any) => {

  log.info('createEmailNotification:', { notification, customer })

  const schemaName = customer.schema

  await createTableIfNotExists(log, 'EMAIL_NOTIFICATION', customer.schema)

  const result = await knex(notificationTableName).withSchema(schemaName).insert(notification).returning('id')

  assert(result.length === 1, 'email notification not saved')

  return result[0].id

}

export const readEmailContent = async (log: any, id: number, customer: any) => {

  log.info('readEmailContent:', { id })

  const schemaName = customer.schema

  const result = await knex(contentTableName).withSchema(schemaName).where({ id }).select().limit(1)

  return result && result.length === 1 ? result[0] : undefined
}

export const readEmailNotification = async (log: any, id: number, customer: any) => {

  log.info('readEmailNotification:', { id })

  const schemaName = customer.schema

  const result = await knex(notificationTableName).withSchema(schemaName).where({ id }).select().limit(1)

  return result && result.length === 1 ? result[0] : undefined
}

export const deleteEmailNotification = async (log: any, id: number, customer: any) => {

  log.info('deleteEmailNotification:', { id })

  const schemaName = customer.schema

  const result = await knex(notificationTableName).withSchema(schemaName).where({ id }).del().limit(1)

  return result && result.length === 1 ? result[0] : undefined
}

export const updateEmailNotification = async (log: any, notification: any, customer: any) => {

  log.info('updateEmailNotification:', { notification, customer })

  assert(notification.id, 'notification.id must not be empty for an update call')

  const schemaName = customer.schema

  const id = notification.id
  delete notification.id

  const result = await knex(notificationTableName).withSchema(schemaName)
    .update(notification)
    .where({ id }).returning('id')

  assert(result.length === 1, 'email notification not updated')

  return result[0].id

}

export const updateEmailContent = async (log: any, content: any, customer: any) => {

  log.info('updateEmailContent:', { content, customer })

  assert(content.id, 'content.id must not be empty for an update call')

  const schemaName = customer.schema

  const id = content.id
  delete content.id

  const result = await knex(contentTableName).withSchema(schemaName)
    .update(content)
    .where({ id }).returning('id')

  assert(result.length === 1, 'email content not updated')

  return result[0].id

}

const fetchSvgElement = async (log: any, content: any, page: any) => {
  const sel = `#${content.svgDataId}`;
  log.info('waitForSelectorThenClickIt -', sel)
  const el = await page.waitForSelector(sel);
  const svg = await el.evaluateHandle((el: any) => {
    document.body.innerHTML = el.outerHTML;
    return document.querySelector("svg");
  });
  return svg
}

export const validateEmailContentCanResolve = async (log: any, content: any, loginId: string) => {
  assert(content.contentType === 'table' || content.contentType === 'svg', 'content.contentType is invalid')
  const config = { username: loginId, password: 'Crazy200', loginUrl: 'https://preprod.skygeni.com/login' }
  const headless = true
  let browserRef: any
  try {
    const { page, browser } = await loginToSkygeni(log, config, headless)
    browserRef = browser

    if (content.navLinkIds && content.navLinkIds.trim().length) {
      const navLinkIds = content.navLinkIds.split(',')
      for (const navlinkId of navLinkIds) {
        await waitForSelectorThenClickIt(log, '#' + navlinkId, page)
      }
    }
    await sleep(4000)
    if (content.filterSetting) {
      const filters = content.filterSetting.split(';')
      for (const filter of filters) {
        const name = filter.split('=')[0]
        const values = filter.split('=')[1].split('|')
        if (values.length > 1) {
          log.info('[filter] fill input-id:', name, 'with value:', values.join(', '))
          await page.$eval(`#${name}`, (el: any, value: any) => {
            el.value = value;
          }, values.join(', '));

        }
        else {
          log.info('[filter] fill input-id:', name, 'with value:', values)
          await page.$eval(`#${name}`, (el: any, value: any) => {
            el.value = value;
          }, values);
        }
        // await waitForSelectorThenClickIt('#'+name, page)
        // const valuesDiv = `#${name}_values ul li`
        // log.info('fetching values from valuesDiv:', valuesDiv)
        // await page.$$eval(valuesDiv, (divs: any[], values: any) => {
        //   let atleastOneValueClicked = false
        //   for (const div of divs) {
        //     for (const value of values) {
        //       if (div.innerText === value) {
        //         div.click()
        //         atleastOneValueClicked = true
        //         break;
        //       }
        //     }
        //   }
        //   console.log('atleastOneValueClicked:', atleastOneValueClicked)
        //   if (!atleastOneValueClicked) {
        //     throw Error(`issue setting the filter`)
        //   }
        // }, values);
        // await page.keyboard.press("Tab");
      }
      await sleep(2000)
      await waitForSelectorThenClickIt(log, `#filter_go`, page)
      await sleep(4000)
    }

    if (content.contentType === 'table') {
      await fetchTableElement(log, content, page)
    } else {
      await fetchSvgElement(log, content, page)
    }
  }
  catch (err: any) {
    if (browserRef) {
      await closeBrowser(browserRef)
    }
    throw err
  }
}

const waitForSelectorThenClickIt = async (log: any, selector: string, page: any) => {
  log.info('waitForSelectorThenClickIt -', selector)
  await page.waitForSelector(selector, { timeout: 30000 })
  await page.click(selector)
}

const fetchTableElement = async (log: any, content: any, page: any) => {

  let tableDataIdsMap:any = {};

  if (content.tableDataId.includes('=')) {
    tableDataIdsMap = content.tableDataId.split(',').reduce((result: any, nameVal: any) => {
      const name = nameVal.split('=')[0]
      const val = nameVal.split('=')[1]
      if (val.toLowerCase() !== 'null') {
        result[name] = '#'+val
      }
      return result
    }, {})
  } else {
    tableDataIdsMap['table'] = '#'+content.tableDataId
    tableDataIdsMap['showmore'] = '#'+content.tableDataId.replace('-table', '-showmore')
  }

  assert(tableDataIdsMap['table']) //required
  assert(tableDataIdsMap['table'].endsWith('-table'), 'tableDataId must end with -table') //required


  let dataExists = true
  try {
    log.info('waitForSelector - css.table:', tableDataIdsMap['table'])
    await page.waitForSelector(tableDataIdsMap['table'], { timeout: 60000 })
  } catch (err: any) {
    if (err.message.includes('timeout')) {
      dataExists = false
    } else {
      throw err
    }
  }

  if (!dataExists) {
    log.info('no data found for: ' + tableDataIdsMap['table'])
    throw Error('not able to send email because data does not exist in the table')
  }

  // not all tables will have a showMore link, 
  // its optional, if it throws timeout error, ignore it
  try {
    if (tableDataIdsMap['showmore']) {
      await sleep(5000) // we need to sleep 5seconds here or there is a chance not all the data in the table will come thru (i know its weird)
      await waitForSelectorThenClickIt(log, tableDataIdsMap['showmore'], page)
    }
  } catch (err: any) {
    // if (!err.message.includes('timeout')) {
    //   log.info('timeout occured trying to click showMore')
    //   throw err
    // }
  }

  const tableHtml = await page.$eval(tableDataIdsMap['table'], (table: any) => table.outerHTML);
  await waitForSelectorThenClickIt(log, '#navlink_Home', page)

  return tableHtml
}

const NOTIFICATION_ENGINE_PATH = '$HOME/skygeni-notifications-engine'
const SEND_TEST_EMAIL_SCRIPT_PATH = `${NOTIFICATION_ENGINE_PATH}/bin/send-test-emails`
const NODE_BIN_PATH = '$HOME/.nvm/versions/node/v18.19.1/bin/node'
const CMD_NO_ARGS = `cd ${NOTIFICATION_ENGINE_PATH} && ${NODE_BIN_PATH} ${SEND_TEST_EMAIL_SCRIPT_PATH}`

export const sendTestEmail = async (log: any, customerId: string, recordId: number) => {
  const exec = require('executive')

  let env;
  if (process.env.NODE_ENV === 'production') {
    env = 'prod'
  } else {
    env = 'dev'
  }

  const cmd = `${CMD_NO_ARGS} -c ${customerId} -id ${recordId} -env ${env}`
  return new Promise((resolve, reject) => {

    exec(cmd, {strict: true}, (err: any, stdout: any, stderr: any) => {
      if (err) {
        reject(stdout)
      } else {
        resolve(undefined)
      }
    })
  })
}
