const FIELDS = Object.freeze({

  id: { name: 'id', type: 'identity' },

  start_date: { name: 'start_date', type: 'datetime' },

  end_date: { name: 'end_date', type: 'datetime', defaultTo: 'knex.fn.now()' },

  email_id: { name: 'email_id', type: 'string:100' },

  login_id: { name: 'login_id', type: 'string:100' },

  error: {name: 'error', type: 'string:4000'},

  srderr: {name: 'stderr', type: 'string:max'},

  stdout: {name: 'stdout', type: 'string:max'},
  
});
  
module.exports = FIELDS