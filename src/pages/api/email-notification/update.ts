import type { NextApiRequest, NextApiResponse } from 'next'
import { updateEmailNotification } from '../../../utils/email'
import {getLogger} from '../../../utils/log'

const log = getLogger('api-update-email-notification')

const validate = (notification: any) => {
  if (
    notification.summaryId && notification.loginId && notification.frequency && notification.primaryRecipient &&
    notification.recipients && notification.catchUpHours && notification.subject && notification.contentIds) {
    return true
  }
  return false
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (!req.method && req.method?.toLowerCase() !== 'post') {
    return res.status(400).json({
      error: 'endpoint only accepts POST requests'
    })
  }

  const notification = req.body.notification

  console.log('notification.id:', notification.id)

  if (!notification.id) {
    return res.status(400).json({
      error: 'notification.id is empty, it must exist for an update call'
    })
  }

  if (!validate(notification)) {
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

  const id = await updateEmailNotification(log, notification, {schema: customer.customerId})

  res.status(200).json({ success: true, id })

}

export default handler
