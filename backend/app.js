const express = require('express')
const app = express()
const cors = require('cors')
const port = 3000
const {Picture} = require('./models')

app.use(cors())

app.get('/pictures', async (req, res) => {
  const pictures = await Picture.findAll()

  res.status(200).json(pictures)
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
