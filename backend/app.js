const express = require('express')
const app = express()
const cors = require('cors')
const port = 3000
const {Picture} = require('./models')

app.use(cors())

app.get('/pictures', async (req, res) => {
  try {
    // Get page from query params, default to 1
    const page = parseInt(req.query.page) || 1
    const limit = 10
    const offset = (page - 1) * limit

    // Get pictures with pagination
    const { count, rows } = await Picture.findAndCountAll({
      limit: limit,
      offset: offset,
      order: [['createdAt', 'DESC']]
    })

    // Calculate total pages
    const totalPages = Math.ceil(count / limit)

    res.status(200).json({
      data: rows,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalItems: count,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
