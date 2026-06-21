import fs from 'fs';
import log4js from 'log4js';

const log = log4js.getLogger('system');

// export const loadObjectFromFile = (file: string) => {
//   let data = fs.readFileSync(FILE_NAME, {encoding: "utf8"});
// }

export const writeObjectToFile = (file: string, object: object, opts?: any) => {
  fs.writeFileSync(file, JSON.stringify(object, null, 2), opts)
  log.info('writeObjectToFile: success ->', file);
}

export const collectInputs = (log: any, inputData: any, input: any) => {
  const isGraphMode = process.env['GRAPH_MODE']
  if (isGraphMode) return false
  let hasAllData = true
  //log.info('--------------------------------------------------------------')
  //log.info('collectInputs - inputData:', inputData)
  for (const port of Object.keys(inputData)) {
    const data = input.getData(port)
    //log.info('-port:', port, '-getData:', data, '!inputData:', !inputData[port])
    if (!inputData[port] && data) {
      //log.info('-setInputData - port:', port, 'value:', data)
      inputData[port] = data;
    } else {
      if (!inputData[port]) hasAllData = false
    }
  }
  log.info('hasAllData:', hasAllData)
  //log.info('--------------------------------------------------------------')
  return hasAllData
}

export const sleep = (ms: any) => new Promise(r => setTimeout(r, ms));
