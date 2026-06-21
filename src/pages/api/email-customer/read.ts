import type { NextApiRequest, NextApiResponse } from 'next'
import { readEmailCustomers } from '../../../utils/email'
import {getLogger} from '../../../utils/log'

const log = getLogger('api-read-email-content')

const handler = async (req: NextApiRequest, res: NextApiResponse) => {

  if (!req.method && req.method?.toLowerCase() !== 'post') {
    return res.status(400).json({
      error: 'endpoint only accepts POST requests'
    })
  }

  const emailCustomers = await readEmailCustomers(log)

  log.info('emailCustomers:', emailCustomers)

  res.status(200).json(emailCustomers)

}

export default handler