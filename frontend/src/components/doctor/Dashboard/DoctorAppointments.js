import React, { useState, useEffect } from 'react';
import { appointmentService } from '../../../services/api/appointments';
import LoadingSpinner from '../../common/LoadingSpinner/LoadingSpinner';
import './DoctorAppointments.css';

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const data = await appointmentService.getDoctorAppointments();
            setAppointments(data.appointments || []);
        } catch (err) {
            console.error('Error fetching appointments:', err);
            setError('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (appointmentId, status) => {
        try {
            await appointmentService.updateAppointmentStatus(appointmentId, status);
            // Optimistic update
            setAppointments(appointments.map(apt =>
                apt._id === appointmentId ? { ...apt, status } : apt
            ));
        } catch (err) {
            console.error('Error updating status:', err);
            alert('Failed to update status');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="doctor-appointments-card">
            <div className="card-header">
                <h3>Today's Appointment Requests</h3>
            </div>

            <div className="appointments-content">
                {error && <div className="error-message">{error}</div>}

                <div className="appointments-list">
                    {appointments.length > 0 ? (
                        appointments.map((apt) => (
                            <div key={apt._id} className="appointment-card">
                                <div className="appointment-info">
                                    <h4>{apt.patient?.name || 'Unknown Patient'}</h4>
                                    <div className="appointment-meta">
                                        <span className="time-slot">🕒 {apt.timeSlot}</span>
                                        <span className="date-slot">📅 {new Date(apt.date).toLocaleDateString()}</span>
                                        <div className="symptoms">Symptoms: {apt.symptoms}</div>
                                    </div>
                                </div>

                                <div className="appointment-actions">
                                    {apt.status === 'scheduled' || apt.status === 'pending' ? (
                                        <>
                                            <button
                                                className="btn-accept"
                                                onClick={() => handleStatusUpdate(apt._id, 'confirmed')}
                                            >
                                                Accept
                                            </button>
                                            <button
                                                className="btn-reject"
                                                onClick={() => handleStatusUpdate(apt._id, 'cancelled')}
                                            >
                                                Reject
                                            </button>
                                        </>
                                    ) : (
                                        <span className={`status-badge ${apt.status}`}>
                                            {apt.status}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-appointments">
                            <p>No appointments pending action</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorAppointments;
