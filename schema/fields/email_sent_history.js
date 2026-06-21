const FIELDS = Object.freeze({

  id: { name: 'id', type: 'identity' },

  start_date: { name: 'start_date', type: 'datetime', defaultTo: 'knex.fn.now()' },

  email_id: { name: 'email_id', type: 'string:100' },

  login_id: { name: 'login_id', type: 'string:100' },

  success_date: {name: 'success_date', type: 'datetime'},

  scheduled_date: {name: 'scheduled_date', type: 'datetime'},

  error_msg: {name: 'error_msg', type: 'string:4000'},
  
});
  
module.exports = FIELDS