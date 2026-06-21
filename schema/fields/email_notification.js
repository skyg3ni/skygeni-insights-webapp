const FIELDS = Object.freeze({

    id: { name: 'id', type: 'identity' },
  
    summary_id: { name: 'summary_id', type: 'string:100' },

    login_id: { name: 'login_id', type: 'string:100' },

    primary_recipient: { name: 'primary_recipient', type: 'string:100' },

    recipients: { name: 'recipients', type: 'string:1000' },

    frequency: { name: 'frequency', type: 'string:50' },

    catch_up_hours: { name: 'catch_up_hours', type: 'int' },

    subject: { name: 'subject', type: 'string:255' },

    bcc: { name: 'bcc', type: 'string:255' },

    cc: { name: 'cc', type: 'string:255' },

    enabled: { name: 'enabled', type: 'boolean' },

    content_ids: { name: 'content_ids', type: 'string:255' },

    url_for_email_template: { name: 'url_for_email_template', type: 'string:1000' },

    url_for_deep_link: { name: 'url_for_deep_link', type: 'string:1000' },

  });
    
  module.exports = FIELDS