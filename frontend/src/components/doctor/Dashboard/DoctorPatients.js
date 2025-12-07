import React, { useState, useEffect } from 'react';
import api from '../../../services/api/config';
import './DoctorPatients.css';

const DoctorPatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const response = await api.get('/doctors/patients');
            if (response.success) {
                setPatients(response.patients);
            }
        } catch (err) {
            setError('Failed to load patients');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading patients...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="doctor-patients">
            <h3>My Patients</h3>
            {patients.length === 0 ? (
                <p>No patients found.</p>
            ) : (
                <div className="patients-grid">
                    {patients.map(patient => (
                        <div key={patient._id} className="patient-card">
                            <div className="patient-info">
                                <h4>{patient.name}</h4>
                                <p><strong>Email:</strong> {patient.email}</p>
                                <p><strong>Gender:</strong> {patient.gender || 'N/A'}</p>
                                <p><strong>Blood Group:</strong> {patient.bloodGroup || 'N/A'}</p>
                                <p><strong>Total Visits:</strong> {patient.totalVisits}</p>
                                <p><strong>Last Visit:</strong> {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DoctorPatients;
