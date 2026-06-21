import type { NextApiRequest, NextApiResponse } from 'next'
import { sendTestEmail } from '../../../utils/email'
import {getLogger} from '../../../utils/log'

const log = getLogger('api-send-test-email-notification')

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (!req.method && req.method?.toLowerCase() !== 'post') {
    return res.status(400).json({
      error: 'endpoint only accepts POST requests'
    })
  }

  if (!Number.isInteger(parseInt(req.body.id))){
    return res.status(400).json({
        error: 'req.body.id must be an integer'
      })
  }

  const id = parseInt(req.body.id)

  log.info('id:', id)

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
    await sendTestEmail(log, customer.customerId, id)
		res.status(200).json({success: true})
  } catch (err: any) {

    let msg = err.message ? err.message : err

    msg = msg.substring(Math.max(0, msg.Length - 200))

    return res.status(400).json({
    	error: err.message ? err.message : err
    })
  }
  
}

export default handler