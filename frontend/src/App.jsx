import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import MyTrips from './pages/MyTrips';
import CreateTrip from './pages/CreateTrip';
import ItineraryBuilder from './pages/ItineraryBuilder';
import ItineraryView from './pages/ItineraryView';
import Budget from './pages/Budget';
import Checklist from './pages/Checklist';
import Notes from './pages/Notes';
import CitySearch from './pages/CitySearch';
import ActivitySearch from './pages/ActivitySearch';
import SharedItinerary from './pages/SharedItinerary';
import Profile from './pages/Profile';
import Community from './pages/Community';
import Invoice from './pages/Invoice';
import BudgetPlanner from './pages/BudgetPlanner';
import Bus from './pages/Bus';
import Plane from './pages/Plane';
import Currency from './pages/Currency';
import Visa from './pages/Visa';
import Hotels from './pages/Hotels';
import Services from './pages/Services';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login"  element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />
      <Route path="/share/:token" element={<SharedItinerary />} />

      <Route path="/"                         element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
      <Route path="/trips"                    element={<PrivateRoute><Layout><MyTrips /></Layout></PrivateRoute>} />
      <Route path="/trips/new"                element={<PrivateRoute><Layout><CreateTrip /></Layout></PrivateRoute>} />
      <Route path="/trips/:id"                element={<PrivateRoute><Layout><ItineraryView /></Layout></PrivateRoute>} />
      <Route path="/trips/:id/builder"        element={<PrivateRoute><Layout><ItineraryBuilder /></Layout></PrivateRoute>} />
      <Route path="/trips/:id/budget"         element={<PrivateRoute><Layout><Budget /></Layout></PrivateRoute>} />
      <Route path="/trips/:id/planner"        element={<PrivateRoute><Layout><BudgetPlanner /></Layout></PrivateRoute>} />
      <Route path="/trips/:id/invoice"        element={<PrivateRoute><Layout><Invoice /></Layout></PrivateRoute>} />
      <Route path="/trips/:id/checklist"      element={<PrivateRoute><Layout><Checklist /></Layout></PrivateRoute>} />
      <Route path="/trips/:id/notes"          element={<PrivateRoute><Layout><Notes /></Layout></PrivateRoute>} />
      <Route path="/cities"                   element={<PrivateRoute><Layout><CitySearch /></Layout></PrivateRoute>} />
      <Route path="/activities"               element={<PrivateRoute><Layout><ActivitySearch /></Layout></PrivateRoute>} />
      <Route path="/planner"                  element={<PrivateRoute><Layout><BudgetPlanner /></Layout></PrivateRoute>} />
      <Route path="/services"                  element={<PrivateRoute><Layout><Services /></Layout></PrivateRoute>} />
      <Route path="/community"                element={<PrivateRoute><Layout><Community /></Layout></PrivateRoute>} />
      <Route path="/profile"                  element={<PrivateRoute><Layout><Profile /></Layout></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
