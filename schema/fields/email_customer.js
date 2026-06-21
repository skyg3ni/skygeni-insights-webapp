const FIELDS = Object.freeze({

    id: { name: 'id', type: 'identity' },
  
    customer_id: { name: 'customer_id', type: 'string:255' },

    validation_login_id: { name: 'validation_login_id', type: 'string:255' },

    validation_password: { name: 'validation_password', type: 'string:255' },

  });
    
  module.exports = FIELDS