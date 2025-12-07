import React, { useState } from 'react';
import DoctorAppointments from './DoctorAppointments';
import DoctorPrescriptions from './DoctorPrescriptions';
import DoctorPatients from './DoctorPatients'; // New component
import DoctorAddPrescription from './DoctorAddPrescription';
import './DoctorDashboard.css';

const DoctorDashboard = () => {
    // 'dashboard' (default), 'appointments', 'patients', 'reports' (prescriptions)
    const [activeView, setActiveView] = useState('dashboard');
    const [editingPrescription, setEditingPrescription] = useState(null);

    // Helper to render the correct component based on active view
    const renderContent = () => {
        switch (activeView) {
            case 'appointments':
                return <DoctorAppointments />;
            case 'patients':
                return <DoctorPatients />;
            case 'reports':
                // Assuming 'Pending Reports' refers to Prescriptions for now
                // Or we can create a specific component if "Reports" meant Lab Reports.
                // Given the context, we show Prescriptions here.
                return <DoctorPrescriptions />;
            case 'dashboard':
            default:
                return (
                    <div className="dashboard-container">
                        <div className="dashboard-full-row">
                            <DoctorAddPrescription
                                editingPrescription={editingPrescription}
                                onCancelEdit={() => setEditingPrescription(null)}
                                onPrescriptionAdded={() => {
                                    setEditingPrescription(null);
                                    // ideally refresh list, but simplistic for now
                                }}
                            />
                        </div>
                        <div className="dashboard-grid">
                            <div className="dashboard-left-col">
                                <DoctorPrescriptions
                                    onEdit={(prescription) => setEditingPrescription(prescription)}
                                />
                            </div>
                            <div className="dashboard-right-col">
                                <DoctorAppointments />
                            </div>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="doctor-dashboard">
            <h2>Doctor Dashboard</h2>

            <div className="dashboard-stats">
                <div
                    className={`stat-card ${activeView === 'appointments' ? 'active' : ''}`}
                    onClick={() => setActiveView('appointments')}
                    style={{ cursor: 'pointer' }}
                >
                    <h3>Today's Appointments</h3>
                    <p>8</p> {/* Dynamic data would come from API */}
                </div>
                <div
                    className={`stat-card ${activeView === 'patients' ? 'active' : ''}`}
                    onClick={() => setActiveView('patients')}
                    style={{ cursor: 'pointer' }}
                >
                    <h3>Total Patients</h3>
                    <p>145</p>
                </div>
                <div
                    className={`stat-card ${activeView === 'reports' ? 'active' : ''}`}
                    onClick={() => setActiveView('reports')}
                    style={{ cursor: 'pointer' }}
                >
                    <h3>Pending Reports</h3>
                    <p>3</p>
                </div>
                {activeView !== 'dashboard' && (
                    <div
                        className="stat-card"
                        onClick={() => setActiveView('dashboard')}
                        style={{ cursor: 'pointer', background: '#f3f4f6' }}
                    >
                        <h3>Back to Dashboard</h3>
                        <p>↩</p>
                    </div>
                )}
            </div>

            <div className="dashboard-content">
                {renderContent()}
            </div>
        </div>
    );
};

export default DoctorDashboard;
