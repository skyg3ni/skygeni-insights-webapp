  // do something smart here...
  function reportSQL({status, error, querySpec, logger}) {
    const stop = Date.now();
    const time = stop - querySpec.start;
    logger.info(stop, status, querySpec.sql);
    if (querySpec.bindings) {
      logger.info(stop, status, 'Bindings:', querySpec.bindings);
    }
    if (error) {
      logger.info(stop, status, 'SQL Error:', error.message);
    }
    logger.info(stop, status, 'That took', time, 'ms');
  };

  module.exports = reportSQL;