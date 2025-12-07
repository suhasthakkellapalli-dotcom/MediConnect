// src/services/api/appointments.js
import api from './config.js';

export const appointmentService = {
  async getPatientAppointments() {
    const response = await api.get('/appointments/patient');
    return response.appointments;
  },

  async bookAppointment(appointmentData) {
    const response = await api.post('/appointments/book', appointmentData);
    return response;
  },

  async getDoctorAppointments() {
    const response = await api.get('/appointments/doctor');
    return response;
  },

  async updateAppointmentStatus(appointmentId, status) {
    const response = await api.put(`/appointments/${appointmentId}/status`, { status });
    return response;
  },

  async getDoctorAvailability(doctorId, date) {
    const response = await api.get(`/appointments/availability/${doctorId}?date=${date}`);
    return response.availability;
  },

  async cancelAppointment(appointmentId) {
    const response = await api.put(`/appointments/${appointmentId}/cancel`);
    return response;
  },

  async rescheduleAppointment(appointmentId, newDate) {
    const response = await api.put(`/appointments/${appointmentId}/reschedule`, {
      newDate
    });
    return response;
  }
};