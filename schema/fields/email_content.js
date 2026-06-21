const FIELDS = Object.freeze({

  id: { name: 'id', type: 'identity' },

  nav_link_ids: { name: 'nav_link_ids', type: 'string:255' },

  table_data_id: { name: 'table_data_id', type: 'string:255' },

  svg_data_id: { name: 'svg_data_id', type: 'string:255' },

  name: { name: 'name', type: 'string:255' },

  intro_text: { name: 'intro_text', type: 'string:2000' },

  content_type: { name: 'content_type', type: 'string:55' },

  filter_setting: { name: 'filter_setting', type: 'string:755' }

});
  
module.exports = FIELDS