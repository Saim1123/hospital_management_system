import { Router, Route } from '@solidjs/router';
import { onMount } from 'solid-js';
import { fetchMe, token } from './stores/authStore';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './routes/Landing';
import Login from './routes/Login';
import RegisterPatient from './routes/RegisterPatient';
import RegisterDoctor from './routes/RegisterDoctor';
import DoctorList from './routes/DoctorList';
import DoctorProfile from './routes/DoctorProfile';
import AppointmentBooking from './routes/AppointmentBooking';
import PatientDashboard from './routes/PatientDashboard';
import DoctorDashboard from './routes/DoctorDashboard';

function Layout(props: { children?: any }) {
  onMount(() => {
    if (token()) {
      fetchMe();
    }
  });

  return (
    <>
      <Navbar />
      <main class="main-content">
        {props.children}
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Router root={Layout}>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register/patient" component={RegisterPatient} />
      <Route path="/register/doctor" component={RegisterDoctor} />
      <Route path="/doctors" component={DoctorList} />
      <Route path="/doctors/:id" component={DoctorProfile} />
      <Route path="/book-appointment/:doctorId" component={() => (
        <ProtectedRoute role="patient">
          <AppointmentBooking />
        </ProtectedRoute>
      )} />
      <Route path="/patient/dashboard" component={() => (
        <ProtectedRoute role="patient">
          <PatientDashboard />
        </ProtectedRoute>
      )} />
      <Route path="/doctor/dashboard" component={() => (
        <ProtectedRoute role="doctor">
          <DoctorDashboard />
        </ProtectedRoute>
      )} />
    </Router>
  );
}
