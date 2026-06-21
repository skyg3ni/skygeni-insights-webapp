import React, { useState, useEffect } from 'react';
import getConfig from 'next/config'

const {publicRuntimeConfig} = getConfig()
const {NODE_ENV} = publicRuntimeConfig

const getCustomer = () => {
  let customer = {}
  if (sessionStorage.getItem('CUSTOMER_OBJECT')) {
    customer = JSON.parse(sessionStorage.getItem('CUSTOMER_OBJECT') as string)
  }
  return customer
}

let internalRefreshHeader: any = null

export const refreshHeader = () =>{
  if (internalRefreshHeader) {
    internalRefreshHeader()
  }
}

export default function Header() {
  const [customer, setCustomer] = useState(null as any);

  if (!internalRefreshHeader) {
    internalRefreshHeader = () => {
      setCustomer(getCustomer())
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && customer === null) {
      setCustomer(getCustomer())
    }
  }, [customer]);

  return (
    <header className="flex flex-row min-h-20 justify-center items-center bg-cyan-800 text-white">

      <div className="text-2xl font-semibold">
        Skygeni Notifications Manager
      </div>

      <div className="top-2 right-3 absolute">
        The ENV is: {NODE_ENV}
        <br />
        {
          customer ? `CID: ${customer.customerId}` : ''
        }
      </div>

    </header>
  )
}