import React, { useState, useEffect } from 'react';
import Button from '@mui/material/Button';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import AddchartIcon from '@mui/icons-material/Addchart';
import { useRouter } from 'next/navigation'
import Modal from '@mui/material/Modal';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import axios from 'axios'
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import assert from 'assert'
import {refreshHeader} from '../components/Header'

const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 320,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

const API = {
  readCustomers: async (setIsLoading: any, setCustomers: any) => {
    setIsLoading('Loading...')
    try {
      const {data} = await axios.post('/api/email-customer/read', {})
      console.log('API.readCustomers.result:', data)
      setCustomers(data)
    } catch (err: any) {
      console.log(err)
      setCustomers([])
    }
    setIsLoading(false)
  },
}

const saveCustomer = (customer: any, setShowModal: any) => {
  sessionStorage.setItem('CUSTOMER_OBJECT', JSON.stringify(customer))
  setShowModal(false)
  refreshHeader()
}

const isModalOpen = () => {
  if (typeof window !== 'undefined') {
    return (!sessionStorage.getItem('CUSTOMER_OBJECT'))
  }
  return true
}

const onSaveClick = (customerId: string, customers: any, setShowModal: any) => {
  let customer = null
  for (const c of customers) {
    if (c.customerId === customerId) {
      customer = c
      break
    }
  }
  assert(customer, 'ERROR: should not get gere')
  saveCustomer(customer, setShowModal)
}

export default function Home() {

  const router = useRouter()
  const [customerId, setCustomerId] = useState(null as any);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(null as any)
  const [customers, setCustomers] = useState(null as any)

  useEffect(() => {

    ;(async () => {
      if (customers === null) {
        await API.readCustomers(setIsLoading, setCustomers)
      } else {
        if (isModalOpen() && showModal == false) {
          setShowModal(true)
        }
      
        if (!isModalOpen() && showModal == true) {
          setShowModal(false)
        }
      }
    })()

  }, [customers, showModal]);

  if (typeof window !== 'undefined') {
    console.log(`sessionStorage.getItem('CUSTOMER_ID'):`, sessionStorage.getItem('CUSTOMER_ID'))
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

  return (

    <main className="flex flex-col justify-center items-center mb-2">

      <div className="text-lg mt-8 font-semibold">
        Choose your task
      </div>

      <div className="mt-10">
        <Button onClick={() => router.push('/create-email-notification')} variant="contained" className="font-semibold" color="primary" startIcon={<MarkEmailUnreadIcon />}>
          Create Email Notification
        </Button>
      </div>

      <div className="mt-10">
        <Button onClick={() => router.push('/create-email-content')} variant="contained" className="font-semibold" color="primary" startIcon={<AddchartIcon />}>
          Create Email Content
        </Button>
      </div>

      <div>
        <Modal
          open={showModal}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
              Enter a valid Customer ID
            </Typography>
            <FormControl style={{width: '100%', marginTop: 20}}>
              <InputLabel id="customer-id-select-label">Customer ID</InputLabel>
              <Select
                labelId="customer-id-select-label"
                id="customer-id-select"
                value={customerId}
                label="Customer ID"
                onChange={(e: any) => setCustomerId(e.target.value)}
              >
                {
                  customers ? 
                    customers.map((customer: any) => {
                      return (
                        <MenuItem key={customer.customerId} value={customer.customerId}>{customer.customerId}</MenuItem>
                      )
                    })
                    : null
                }
              </Select>
            </FormControl>
            <div style={{textAlign: 'center'}}>
              <Button style={{marginTop: 20}} onClick={() => onSaveClick(customerId, customers, setShowModal)} variant="contained" className="font-semibold" color="primary">
                Save
              </Button>
            </div>

          </Box>
        </Modal>
      </div>

    </main>

  );
}
