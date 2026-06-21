const ENV = process.env.NODE_ENV || 'development'

const tablePrefix = ENV === 'production' ? '' : 'DEV_'

const TABLES = Object.freeze({

  EMAIL_CONTENT: {
    name: `${tablePrefix}email_content`,
    origin: 'skygeni.emails',
    fields: require('./fields/email_content'),
  },

  EMAIL_NOTIFICATION: {
    name: `${tablePrefix}email_notification`,
    origin: 'skygeni.emails',
    fields: require('./fields/email_notification'),
  },

  EMAIL_RUN_HISTORY: {
    name: `${tablePrefix}email_run_history`,
    origin: 'skygeni.emails',
    fields: require('./fields/email_run_history'),
  },

  EMAIL_SENT_HISTORY: {
    name: `${tablePrefix}email_sent_history`,
    origin: 'skygeni.emails',
    fields: require('./fields/email_sent_history'),
  },

  EMAIL_CUSTOMER: {
    name: `${tablePrefix}email_customer`,
    origin: 'skygeni.emails',
    fields: require('./fields/email_customer'),
  },

});

module.exports = TABLES;
