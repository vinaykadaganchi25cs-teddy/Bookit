import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { createContext, useReducer, lazy, Suspense } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { BookItProvider, useBookIt } from "./context/BookItContext";
import { initialState, reducer } from "./reducer/UseReducer";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HeroScroll3D from "./components/HeroScroll3D";
import Login from "./components/auth/Login";
import About from "./components/About";
import Contact from "./components/Contact";
import ErrorPage from "./components/ErrorPage";
import Halls from "./components/halls/Halls";
const HallsAdmin = lazy(() => import("./components/halls/HallsAdmin"));
import HallsEdit from "./components/halls/HallsEdit";
import HallForm from "./components/halls/HallForm";
const BookingForm = lazy(() => import("./components/bookings/BookingForm"));
const BookingsAdmin = lazy(() => import("./components/bookings/BookingsAdmin"));
const BookingsFaculty = lazy(() => import("./components/bookings/BookingsFaculty"));
const BookingView = lazy(() => import("./components/bookings/BookingView"));
const AdminDashboard = lazy(() => import("./components/dashboard/AdminDashboard"));
import { CalendarView } from "./components/CalendarView";

export const UserContext = createContext();

const AppRoutes = () => {
  const { isAuthenticated, role } = useBookIt();

  // Unauthenticated visitors see ONLY the pure 3D drone-shot Landing Page & Login Page
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/" element={<HeroScroll3D />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Authenticated users see strictly their logged-in portal (Admin OR Customer)
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={role === "admin" ? <AdminDashboard /> : <Halls />} />
        <Route path="/halls" element={role === "admin" ? <HallsAdmin /> : <Halls />} />
        <Route path="/theatres" element={<Halls mode="theatres" />} />
        <Route path="/pvr-inox" element={<Halls mode="pvr-inox" />} />
        <Route
          path="/halls/:hallId/:hallName"
          element={role === "admin" ? <HallsEdit /> : <Navigate to="/halls" replace />}
        />
        <Route
          path="/hallForm"
          element={role === "admin" ? <HallForm /> : <Navigate to="/halls" replace />}
        />
        <Route path="/calendar" element={<CalendarView />} />
        <Route
          path="/bookings"
          element={role === "admin" ? <BookingsAdmin /> : <BookingsFaculty />}
        />
        <Route path="/bookingForm/:hallId/:hallName" element={<BookingForm />} />
        <Route path="/bookingsView/:bookingId" element={<BookingView />} />
        <Route path="/profile" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/*" element={<ErrorPage />} />
      </Routes>
      <Footer />
    </>
  );
};

const App = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <UserContext.Provider value={{ state, dispatch }}>
      <BookItProvider>
        <Suspense fallback={<div role="status">Loading…</div>}><AppRoutes /></Suspense>
        <ToastContainer
          position="bottom-right"
          autoClose={3200}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
        />
      </BookItProvider>
    </UserContext.Provider>
  );
};

export default App;
