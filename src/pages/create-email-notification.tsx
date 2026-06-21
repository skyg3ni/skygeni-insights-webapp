import React, { useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { useRouter } from 'next/router'
import CircularProgress from '@mui/material/CircularProgress';
import axios from 'axios';
import assert from 'assert'

const INITIAL_STATE: any = {
  summaryId: '',
  loginId: '',
  frequency: '',
  primaryRecipient: '',
  recipients: '',
  catchUpHours: 8,
  subject: '',
  cc: '',
  bcc: '',
  contentIds: '',
  enabled: true,
  id: undefined,
  urlForEmailTemplate: '',
  urlForDeepLink: '',
}

const API = {
  sendTestEmail: async (id: number, setIsLoading: any, setError: any, customer: any) => {
    try {
      setIsLoading('Sending test email notification...')
      const {data} = await axios.post('/api/email-notification/send-test', {id, customer})
      console.log('API.send-test.result:', data)
      setIsLoading(false)
      return data
    } catch (err: any) {
      setIsLoading(false)
      console.log('got here 1')
      console.log(err)
      if (err.response && err.response.data && err.response.data.error) {
        console.log('got here 2')
        setError('Send test email failed! ' + err.response.data.error)
      }
      //else setError(err.message)
    }
  },
  create: async (state: any, setIsLoading: any, setError: any, customer: any) => {
    try {
      setIsLoading('Creating email notification...')
      const {data} = await axios.post('/api/email-notification/create', {notification: state, customer})
      console.log('API.create.result:', data)
      return data
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      }
      else setError(err.message)
    }
    setIsLoading(false)
  },
  read: async (id: number, setIsLoading: any, setError: any, customer: any) => {
    try {
      setIsLoading('Reading email notification...')
      const {data} = await axios.post('/api/email-notification/read', {id, customer})
      console.log('API.read.result:', data)
      setIsLoading(false)
      return data
    } catch (err: any) {
      setIsLoading(false)
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      }
      else setError(err.message)
    }
  },
  update: async (state: any, setIsLoading: any, setError: any, customer: any) => {
    try {
      setIsLoading('Updating email notification...')
      const {data} = await axios.post('/api/email-notification/update', {notification: state, customer})
      console.log('API.update.result:', data)
      return data
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      }
      else setError(err.message)
    }
    setIsLoading(false)
  },
}

const submit = async (state: any, setSubmitResult: any, setIsLoading: any, setError: any, customer: any) => {
  let data;
  if (!state.id) {
    // create
    data = await API.create(state, setIsLoading, setError, customer)
  } else {
    // update
    data = await API.update(state, setIsLoading, setError, customer)
  }
  if (data.success === true) {
    data = await API.sendTestEmail(data.id, setIsLoading, setError, customer)
    if (data && data.success === true) {
      setSubmitResult(data)
    }
  }
}

export default function CreateEmail() {

  const [submitButtonDisbaled, setSubmitButtonDisabled] = useState(true)
  const [state, setState] = useState(INITIAL_STATE);
  const [submitResult, setSubmitResult] = useState(null as any)
  const [existingId, setExistingId] = useState(null as any)
  const [error, setError] = useState(null as any)
  const [isLoading, setIsLoading] = useState(null as any)
  const router = useRouter()

  const getCustomer = () => {
    let customer = null
    if (typeof window !== 'undefined') {
      if (!sessionStorage.getItem('CUSTOMER_OBJECT')) {
        router.push('/home')
        return null
      }
      customer = JSON.parse(sessionStorage.getItem('CUSTOMER_OBJECT') as string)
    }
    assert(customer, 'ERROR: should not get gere')
    return customer
  }

  const _setState = (opts: any) => {
    setState({...state, ...opts})
  }

  useEffect(() => {

    console.log('state:', state)
    
    if (!existingId && router.query.id) {
      setExistingId(router.query.id)
    }

    ;(async () => {
      if (!error && existingId && Number.isInteger(parseInt(existingId)) && !state.id) {
        const existingNotification = await API.read(parseInt(existingId), setIsLoading, setError, getCustomer())
        console.log('existingNotification:', existingNotification)
        if (existingNotification) {
          setState(existingNotification)
        } else {
          setError(`notification not found with id: ${existingId}`)
        }
      }
    })()
      .catch((err: any) => setError(err))

    validate()
    
  }, [state, existingId, error, router.query]);
 
  const validate = () => {
    if (state.urlForDeepLink && state.urlForEmailTemplate &&
        state.summaryId && state.loginId && state.frequency && state.primaryRecipient && 
        state.recipients && state.catchUpHours && state.subject && state.contentIds) {

      if (submitButtonDisbaled) {
        setSubmitButtonDisabled(false)
      }
      return
    }
    if (!submitButtonDisbaled) {
      setSubmitButtonDisabled(true)
    }
  }

  const onTextChange = (name: string, e: any) => {
    _setState({[name]: e.target.value})
  }

  if (isLoading) {
    return (
      <main className="flex flex-col justify-center items-center mb-2 h-40">
        <CircularProgress className="mt-7" />
        <div className="text-xl mt-7 font-semibold mb-5">
          {isLoading}
        </div>
      </main>
    )
  }

  if (submitResult) {
    return (
      <main className="flex flex-col justify-center items-center mb-2 h-40">
        <div className="text-xl mt-7 font-semibold mb-5">
          {state.id ? 'Update' : 'Create'} Email Notification
        </div>
        <div className="text-xl mt-7 font-semibold">
          RESULT: {JSON.stringify(submitResult)}
        </div>
        <div className="mt-7">
          VIEW_RESULT:
        </div>
        <div className="mt-3 text-blue-800">
          select * from {getCustomer() ? getCustomer().customerId : 'NULL'}.DEV_EMAIL_NOTIFICATION
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex flex-col justify-center items-center mb-2 h-full break-words">
        <div className="text-xl mt-7 font-semibold mb-3">
          {state.id ? 'Update' : 'Create'} Email Notification
        </div>
        <div className="text-l mb-1">
          ERROR:
        </div>
        <div style={{whiteSpace: 'pre-line'}} className="w-10/12">
          {error}
        </div>
      </main>
    )
  }

  return (

    <main className="flex flex-col justify-center items-center mb-2">

      <div className="w-[34rem]">

        <div className="text-xl mt-7 font-semibold">
          {state.id ? 'Update' : 'Create'} Email Notification
        </div>

        <div className="mt-6">
          <TextField
            required
            id="summary-id"
            label="Summary ID"
            onChange={(e: any) => onTextChange('summaryId', e)}
            value={state.summaryId}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="login-id"
            label="Login ID"
            onChange={(e: any) => onTextChange('loginId', e)}
            value={state.loginId}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="frequency"
            label="Frequency (provide a cron expression)"
            onChange={(e: any) => onTextChange('frequency', e)}
            value={state.navLinkIds}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="primary-recipient"
            label="Primary recipient"
            onChange={(e: any) => onTextChange('primaryRecipient', e)}
            value={state.primaryRecipient}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="recipients"
            label="Recipients"
            onChange={(e: any) => onTextChange('recipients', e)}
            value={state.recipients}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="urlForEmailTemplate"
            label="URL for email template"
            onChange={(e: any) => onTextChange('urlForEmailTemplate', e)}
            value={state.urlForEmailTemplate}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="urlForDeepLink"
            label="URL for deep link"
            onChange={(e: any) => onTextChange('urlForDeepLink', e)}
            value={state.urlForDeepLink}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="subject"
            label="Subject"
            onChange={(e: any) => onTextChange('subject', e)}
            value={state.subject}
          />
        </div>

        <div className="mt-5">
          <TextField
            id="cc"
            label="CC"
            onChange={(e: any) => onTextChange('cc', e)}
            value={state.cc}
          />
        </div>

        <div className="mt-5">
          <TextField
            id="bcc"
            label="BCC"
            onChange={(e: any) => onTextChange('bcc', e)}
            value={state.bcc}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="content-ids"
            label="Content IDs"
            onChange={(e: any) => onTextChange('contentIds', e)}
            value={state.contentIds}
          />
        </div>

        <div className="mt-7 mb-7 text-center">
          <Button onClick={() => submit(state, setSubmitResult, setIsLoading, setError, getCustomer())} disabled={submitButtonDisbaled} variant="contained" className="font-semibold" color="primary">
            {state.id ? 'Update' : 'Create'}
          </Button>
        </div>

      </div>

    </main>

  );
}
