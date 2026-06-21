import type { NextApiRequest, NextApiResponse } from 'next'
import { readEmailNotification } from '../../../utils/email'
import { getLogger } from '../../../utils/log'

const log = getLogger('api-read-email-notification')

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (!req.method && req.method?.toLowerCase() !== 'post') {
    return res.status(400).json({
      error: 'endpoint only accepts POST requests'
    })
  }

  if (!Number.isInteger(parseInt(req.body.id))) {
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

  const emailNotification = await readEmailNotification(log, id, { schema: customer.customerId })

  log.info('emailNotification:', emailNotification)

  res.status(200).json(emailNotification)

}

export default handler