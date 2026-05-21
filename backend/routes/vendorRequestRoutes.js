import express from 'express';
import {
  submitVendorRequest,
  getVendorRequests,
  approveVendorRequest,
  rejectVendorRequest,
} from '../controllers/vendorRequestController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(protect, admin, getVendorRequests)
  .post(protect, submitVendorRequest);
router.route('/:id/approve').put(protect, admin, approveVendorRequest);
router.route('/:id/reject').put(protect, admin, rejectVendorRequest);

export default router;
