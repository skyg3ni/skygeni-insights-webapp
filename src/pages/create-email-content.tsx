import React, { useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import { useRouter } from 'next/router'
import CircularProgress from '@mui/material/CircularProgress';
import axios from 'axios'
import assert from 'assert'

const INITIAL_STATE: any = {
  navLinkIds: '',
  tableDataId: '',
  svgDataId: '',
  contentType: '',
  name: '',
  introText: '',
  filterSetting: ''
}

const API = {
  create: async (state: any, setSubmitResult: any, setIsLoading: any, setError: any, customer: any) => {
    setIsLoading('Creating email content...')
    try {
      const {data} = await axios.post('/api/email-content/create', {content: state, customer})
      console.log('API.create.result:', data)
      setSubmitResult(data)
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      }
      else setError(err.message)
    }
    setIsLoading(false)
  },
  read: async (id: number, setIsLoading: any, setError: any, customer: any) => {
    setIsLoading('Reading email content...')
    try {
      const {data} = await axios.post('/api/email-content/read', {id, customer})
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
  update: async (state: any, setSubmitResult: any, setIsLoading: any, setError: any, customer: any) => {
    setIsLoading('Updating email content...')
    try {
      const {data} = await axios.post('/api/email-content/update', {content: state, customer})
      console.log('API.update.result:', data)
      setSubmitResult(data)
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      }
      else setError(err.message)
    }
    setIsLoading(false)
  },
}

const submit = (state: any, setSubmitResult: any, setIsLoading: any, setError: any, customer: any) => {
  if (!state.id) {
    // create
    API.create(state, setSubmitResult, setIsLoading, setError, customer)
  }
  else {
    // update
    API.update(state, setSubmitResult, setIsLoading, setError, customer)
  }
}

export default function CreateContent() {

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

  useEffect(() => {

    // console.log('state:', state)
    // console.log('router.query.id:', router.query.id)

    if (!existingId && router.query.id) {
      setExistingId(router.query.id)
    }

    ;(async () => {
      if (!error && existingId && Number.isInteger(parseInt(existingId)) && !state.id) {
        const existingContent = await API.read(parseInt(existingId), setIsLoading, setError, getCustomer())
        console.log('existingContent:', existingContent)
        if (existingContent) {
          setState(existingContent)
        } else {
          setError(`content not found with id: ${existingId}`)
        }
      }
    })()
      .catch((err: any) => setError(err))

    validate()
    
  }, [state, existingId, error, router.query]);

  const _setState = (opts: any) => {
    setState({...state, ...opts})
  }
 
  const validate = () => {
    if (state && state.introText && state.navLinkIds && state.name) {
      if (state.tableDataId || state.svgDataId) {
        if (submitButtonDisbaled) {
          setSubmitButtonDisabled(false)
        }
        return
      }
    }
    if (!submitButtonDisbaled) {
      setSubmitButtonDisabled(true)
    }
  }

  const createCheckboxOnClickFunction = (contentType: string) => {
    return (e: any) => {
      const checked = e.target.checked
      console.log('checked:', checked);
      if (checked) {
        _setState({contentType})
      } else {
        _setState({svgDataId: '', contentType: '', tableDataId: ''})
        setSubmitButtonDisabled(true)
      }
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
          {state.id ? 'Update' : 'Create'} Email Content
        </div>
        <div className="text-xl mt-7 font-semibold">
          RESULT: {JSON.stringify(submitResult)}
        </div>
        <div className="mt-7">
          VIEW_RESULT:
        </div>
        <div className="mt-3 text-blue-800">
          select * from {getCustomer() ? getCustomer().customerId : 'NULL'}.DEV_EMAIL_CONTENT
        </div>
      </main>
    )
  }


  if (error) {
    return (
      <main className="flex flex-col justify-center items-center mb-2 h-40">
        <div className="text-xl mt-7 font-semibold mb-5">
          {state.id ? 'Update' : 'Create'} Email Content
        </div>
        <div className="text-xl mt-7 font-semibold">
          ERROR: {JSON.stringify(error)}
        </div>
      </main>
    )
  }

  return (

    <main className="flex flex-col justify-center items-center mb-2">

      <div className="w-[34rem]">

        <div className="text-xl mt-7 font-semibold">
          {state.id ? 'Update' : 'Create'} Email Content
        </div>

        <div className="mt-6">
          <TextField
            required
            id="name"
            label="Name"
            onChange={(e: any) => onTextChange('name', e)}
            value={state.name}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="intro-text"
            label="Intro Text"
            onChange={(e: any) => onTextChange('introText', e)}
            value={state.introText}
          />
        </div>

        <div className="mt-5">
          <TextField
            required
            id="navlink-ids"
            label="Nav Link IDs"
            onChange={(e: any) => onTextChange('navLinkIds', e)}
            value={state.navLinkIds}
          />
        </div>

        <div className="mt-5">
          <FormControlLabel control={<Checkbox defaultChecked={state.contentType === 'table'} disabled={state.contentType === 'svg'} onClick={createCheckboxOnClickFunction('table')} />} label="Content is a table" />
        </div>
        <div>
          <TextField
            disabled={state.contentType !== 'table'}
            required={state.contentType === 'table'}
            id="table-data-id"
            label="Table Data ID"
            onChange={(e: any) => onTextChange('tableDataId', e)}
            value={state.tableDataId}
          />
        </div>

        <div className="mt-5">
          <FormControlLabel control={<Checkbox defaultChecked={state.contentType === 'svg'} disabled={state.contentType === 'table'} onClick={createCheckboxOnClickFunction('svg')} />} label="Content is an svg" />
        </div>
        <div>
          <TextField
            disabled={state.contentType !== 'svg'}
            required={state.contentType === 'svg'}
            id="svg-data-id"
            label="SVG Data ID"
            onChange={(e: any) => onTextChange('svgDataId', e)}
            value={state.svgDataId}
          />
        </div>

        <div className="mt-7">
          <TextField
            id="filter-setting"
            label="Filter Setting (optional)"
            onChange={(e: any) => onTextChange('filterSetting', e)}
            value={state.filterSetting}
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
