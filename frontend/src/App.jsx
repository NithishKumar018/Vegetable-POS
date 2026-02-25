import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/Common/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/Layout/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Sales from './pages/Sales';
import ManageSales from './pages/ManageSales';
import Purchases from './pages/Purchases';
import ManagePurchases from './pages/ManagePurchases';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import InvoiceView from './pages/InvoiceView';
import Profile from './pages/Profile';
import SalesReport from './pages/SalesReport';

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <HashRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />

                        <Route path="/" element={
                            <ProtectedRoute>
                                <DashboardLayout />
                            </ProtectedRoute>
                        }>
                            <Route index element={<Navigate to="/dashboard" replace />} />
                            <Route path="dashboard" element={<Dashboard />} />
                            <Route path="products" element={<Products />} />
                            <Route path="customers" element={<Customers />} />
                            <Route path="sales" element={<Sales />} />
                            <Route path="sales/:id/edit" element={<Sales />} />
                            <Route path="manage-sales" element={<ManageSales />} />
                            <Route path="purchases" element={<Purchases />} />
                            <Route path="purchases/:id/edit" element={<Purchases />} />
                            <Route path="manage-purchases" element={<ManagePurchases />} />
                            <Route path="payments" element={<Payments />} />
                            <Route path="reports" element={<Reports />} />
                            <Route path="invoice/:id" element={<InvoiceView />} />
                            <Route path="sales-report" element={<SalesReport />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>
                    </Routes>
                    <ToastContainer />
                </HashRouter>
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;
