import log4js from 'log4js'

export const getLogger = (name: string) => {
  const log = log4js.getLogger(name)
  log.level = "debug";
  return log;
}