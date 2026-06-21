import type { NextApiRequest, NextApiResponse } from 'next'
import { updateEmailContent, validateEmailContentCanResolve } from '../../../utils/email'
import {getLogger} from '../../../utils/log'

const log = getLogger('api-update-email-content')

const validate = (state: any) => {
  if (state && state.introText && state.navLinkIds && state.name) {
    if (state.tableDataId || state.svgDataId) {
      return true
    }
  }
  return false
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (!req.method && req.method?.toLowerCase() !== 'post') {
    return res.status(400).json({
      error: 'endpoint only accepts POST requests'
    })
  }

  const content = req.body.content

  if (!content.id) {
    return res.status(400).json({
      error: 'content.id is empty, it must exist for an update call'
    })
  }


  if (!validate(content)) {
    return res.status(400).json({
      error: 'validation of state object failed'
    })
  }

  const customer = req.body.customer
  log.info('customer:', customer)
  if (!customer) {
    return res.status(400).json({
      error: 'customer object not found in request'
    })
  }
  if (!customer.customerId) {
    return res.status(400).json({
      error: 'customerId not found in customer object'
    })
  }

  try {
    await validateEmailContentCanResolve(log, content, customer.validationLoginId)
  } catch (err: any) {
    return res.status(400).json({
      error: 'not able to resolve content:' + err.message
    })
  }

  const id = await updateEmailContent(log, content, {schema: customer.customerId})

  res.status(200).json({ success: true, id })

}

export default handler
