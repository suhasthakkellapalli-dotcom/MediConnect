import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  bookAppointment,
  getPatientAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
  cancelAppointment
} from '../controllers/appointmentController.js';

const router = express.Router();

// Patient routes
router.post('/book', protect, authorize('patient'), bookAppointment);
router.get('/patient', protect, authorize('patient'), getPatientAppointments);

// Doctor routes
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);

// Common routes
router.put('/:id/status', protect, updateAppointmentStatus);
router.put('/:id/cancel', protect, cancelAppointment);

export default router;