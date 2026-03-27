import express from 'express'
import * as controllers from '../controllers/price'
// CRUD
const router = express.Router()

router.get('/all', controllers.getPrices);
router.get('/price', controllers.getPriceCode)

export default router