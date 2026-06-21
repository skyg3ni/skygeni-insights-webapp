
const { injectDbConfig } = require('./injectDbConfig')

;(async () => {
  await injectDbConfig()
})()
  .catch(async (err) => {
    console.log(err)
    process.exit(1)
  })
