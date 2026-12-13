import express from 'express';
import {
  createCustomer, getCustomers, getCustomer, updateCustomer, deleteCustomer, getStats, getFollowUps
} from '../controllers/customerController.js';

const router = express.Router();

router.route('/').post(createCustomer).get(getCustomers);
router.get('/stats', getStats);
router.get('/follow-ups', getFollowUps);
router.route('/:id').get(getCustomer).put(updateCustomer).delete(deleteCustomer);

export default router;
