import { useEffect, lazy, Suspense } from 'react';

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { CircularProgress } from '@mui/material';
import { initializePaddle } from '@paddle/paddle-js';

import { NotFound } from './pages/NotFound';

import { Layout } from './layouts/Layout';

import { AppConfiguration } from './components/AppConfiguration';

import { GlobalModalOuterContextProvider, GlobalModal } from './components/UI/GlobalModal';

import { RouteErrorBoundary } from './components/ErrorBoundary/RouteErrorBoundary';

import { GlobalSnackbarProvider } from './contexts/SnackbarContext';

import { AuthProvider } from './contexts/AuthContext';

import { SubscriptionProvider } from './contexts/SubscriptionContext';

import { NotificationProvider } from './contexts/NotificationContext';

import { CompanyRoleProvider } from './contexts/CompanyRoleContext';

import { CurrencyProvider } from './contexts/CurrencyContext';

import { AnalyticsTracker } from './components/AnalyticsTracker';
import { CookieConsent } from './components/CookieConsent';
import { DocumentTitle } from './components/DocumentTitle';

import env from './config/env';
import './App.css';

// Each page is loaded the first time it is opened, which keeps the first download small.
const Login = lazy(() => import('./pages/auth/Login').then((m) => ({ default: m.Login })));
const Signup = lazy(() => import('./pages/auth/Signup').then((m) => ({ default: m.Signup })));
const WorkerSignup = lazy(() => import('./pages/auth/WorkerSignup').then((m) => ({ default: m.WorkerSignup })));
const CompanyMemberSignup = lazy(() => import('./pages/auth/CompanyMemberSignup').then((m) => ({ default: m.CompanyMemberSignup })));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword').then((m) => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword').then((m) => ({ default: m.ResetPassword })));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail').then((m) => ({ default: m.VerifyEmail })));
const ResendVerification = lazy(() => import('./pages/auth/ResendVerification').then((m) => ({ default: m.ResendVerification })));
const CompanyPage = lazy(() => import('./pages/company/CompanyPage').then((m) => ({ default: m.CompanyPage })));
const CompanyProfile = lazy(() => import('./pages/company/CompanyProfile').then((m) => ({ default: m.CompanyProfile })));
const WorkerDetail = lazy(() => import('./pages/company/WorkerDetail').then((m) => ({ default: m.WorkerDetail })));
const Compliance = lazy(() => import('./pages/company/Compliance').then((m) => ({ default: m.Compliance })));
const LeaveRequests = lazy(() => import('./pages/company/LeaveRequests').then((m) => ({ default: m.LeaveRequests })));
const PublicCompanyProfile = lazy(() => import('./pages/public/PublicCompanyProfile').then((m) => ({ default: m.PublicCompanyProfile })));
const WorkerPage = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerPage })));
const WorkerDashboard = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerDashboard })));
const WorkerJobWorkflowsList = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerJobWorkflowsList })));
const WorkerJobWorkflowDetail = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerJobWorkflowDetail })));
const WorkerStepsList = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerStepsList })));
const WorkerStepDetail = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerStepDetail })));
const WorkerProfile = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerProfile })));
const WorkerAssets = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerAssets })));
const WorkerForms = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerForms })));
const WorkerFormDetail = lazy(() => import('./pages/worker').then((m) => ({ default: m.WorkerFormDetail })));
const InvitationsPage = lazy(() => import('./pages/invitations').then((m) => ({ default: m.InvitationsPage })));
const ClientPage = lazy(() => import('./pages/client/ClientPage').then((m) => ({ default: m.ClientPage })));
const JobsPage = lazy(() => import('./pages/jobs/JobsPage').then((m) => ({ default: m.JobsPage })));
const NewJobPage = lazy(() => import('./pages/jobs/NewJobPage').then((m) => ({ default: m.NewJobPage })));
const EditJobPage = lazy(() => import('./pages/jobs/EditJobPage').then((m) => ({ default: m.EditJobPage })));
const JobDetailsPage = lazy(() => import('./pages/jobs/JobDetailsPage').then((m) => ({ default: m.JobDetailsPage })));
const TemplatesPage = lazy(() => import('./pages/templates/TemplatesPage').then((m) => ({ default: m.TemplatesPage })));
const TemplateFieldsPage = lazy(() => import('./pages/templates/TemplateFieldsPage').then((m) => ({ default: m.TemplateFieldsPage })));
const WorkflowsPage = lazy(() => import('./pages/workflows/WorkflowsPage').then((m) => ({ default: m.WorkflowsPage })));
const WorkflowBuilderPage = lazy(() => import('./pages/workflows/WorkflowBuilderPage').then((m) => ({ default: m.WorkflowBuilderPage })));
const CustomersPage = lazy(() => import('./pages/customers/CustomersPage').then((m) => ({ default: m.CustomersPage })));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const MapsPage = lazy(() => import('./pages/assets').then((m) => ({ default: m.MapsPage })));
const AssetsPage = lazy(() => import('./pages/assets').then((m) => ({ default: m.AssetsPage })));
const EquipmentDetails = lazy(() => import('./pages/assets').then((m) => ({ default: m.EquipmentDetails })));
const FormsPage = lazy(() => import('./pages/forms').then((m) => ({ default: m.FormsPage })));
const FormTemplateBuilderPage = lazy(() => import('./pages/forms').then((m) => ({ default: m.FormTemplateBuilderPage })));
const FormSubmissionDetailPage = lazy(() => import('./pages/forms').then((m) => ({ default: m.FormSubmissionDetailPage })));
const InvoicesPage = lazy(() => import('./pages/invoices').then((m) => ({ default: m.InvoicesPage })));
const LineItemsPage = lazy(() => import('./pages/lineItems').then((m) => ({ default: m.LineItemsPage })));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const SubscribePage = lazy(() => import('./pages/subscription').then((m) => ({ default: m.SubscribePage })));
const SubscriptionSuccessPage = lazy(() => import('./pages/subscription').then((m) => ({ default: m.SubscriptionSuccessPage })));
const SubscriptionCancelPage = lazy(() => import('./pages/subscription').then((m) => ({ default: m.SubscriptionCancelPage })));


const PageLoading = () => (
  <div role="status" aria-label="Loading" style={{ display: 'grid', placeItems: 'center', minHeight: '40vh' }}>
    <CircularProgress />
  </div>
);

function App() {
  useEffect(() => {
    if (!env.paddleToken) return;
    initializePaddle({
      token: env.paddleToken,
      environment: env.paddleEnvironment,
    });
  }, []);

  return (
    <GlobalSnackbarProvider>
      <GlobalModalOuterContextProvider>
        <AuthProvider>
          <Router>
            <DocumentTitle />
            <AnalyticsTracker />
            <CookieConsent />
            <CurrencyProvider>
              <SubscriptionProvider>
                <NotificationProvider>
                  <CompanyRoleProvider>
                    <AppConfiguration />
                    {/* Pages inside the app layout have their own boundary, so the menus stay on screen */}
                    <RouteErrorBoundary>
                      <Suspense fallback={<PageLoading />}>
                      <Routes>
                        {/* Public routes - No layout */}
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/signup/worker" element={<WorkerSignup />} />
                        <Route path="/signup/company-member" element={<CompanyMemberSignup />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signin" element={<Login />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/verify-email" element={<VerifyEmail />} />
                        <Route path="/resend-verification" element={<ResendVerification />} />
                        <Route path="/public/company/:publicId" element={<PublicCompanyProfile />} />
                        <Route path="/public/company/:publicId/:companySlug" element={<PublicCompanyProfile />} />

                        {/* Protected routes - With Layout (Sidebar + TopNav) */}
                        <Route element={<Layout />}>
                          <Route path="/company" element={<CompanyPage />} />
                          <Route path="/company/profile" element={<CompanyProfile />} />
                          <Route path="/company/workers" element={<WorkerPage />} />
                          <Route path="/company/workers/:workerId" element={<WorkerDetail />} />
                          <Route path="/company/compliance" element={<Compliance />} />
                          <Route path="/company/leave-requests" element={<LeaveRequests />} />
                          <Route path="/company/invitations" element={<InvitationsPage />} />
                          <Route path="/company/clients" element={<ClientPage />} />
                          {/* Old address of the placeholder equipment page: send people to the real one */}
                          <Route path="/company/equipments" element={<Navigate to="/company/assets" replace />} />
                          <Route path="/company/customers" element={<CustomersPage />} />
                          <Route path="/company/settings" element={<SettingsPage />} />
                          <Route path="/company/jobs" element={<JobsPage />} />
                          <Route path="/company/jobs/new" element={<NewJobPage />} />
                          <Route path="/company/jobs/:jobId/details" element={<JobDetailsPage />} />
                          <Route path="/company/jobs/:jobId/edit" element={<EditJobPage />} />
                          <Route path="/company/jobs/templates" element={<TemplatesPage />} />
                          <Route path="/company/jobs/templates/:templateId/fields" element={<TemplateFieldsPage />} />
                          <Route path="/company/workflows" element={<WorkflowsPage />} />
                          <Route path="/company/workflows/:workflowId/builder" element={<WorkflowBuilderPage />} />
                          <Route path="/company/assets" element={<AssetsPage />} />
                          <Route path="/company/assets/groups" element={<Navigate to="/company/assets" replace />} />
                          <Route path="/company/assets/:assetId/history" element={<EquipmentDetails />} />
                          <Route path="/company/maps" element={<MapsPage />} />
                          {/* Old Maps URL, kept so existing links and bookmarks still work. */}
                          <Route path="/company/assets/maps" element={<Navigate to="/company/maps" replace />} />
                          <Route path="/company/forms" element={<FormsPage />} />
                          <Route path="/company/forms/templates/:templateId/builder" element={<FormTemplateBuilderPage />} />
                          <Route path="/company/forms/submissions/:submissionId" element={<FormSubmissionDetailPage />} />
                          <Route path="/company/line-items" element={<LineItemsPage />} />
                          <Route path="/company/invoices" element={<InvoicesPage />} />
                          <Route path="/notifications" element={<NotificationsPage />} />
                          <Route path="/subscribe" element={<SubscribePage />} />
                          <Route path="/subscription/success" element={<SubscriptionSuccessPage />} />
                          <Route path="/subscription/cancel" element={<SubscriptionCancelPage />} />

                          {/* Worker routes */}
                          <Route path="/worker" element={<WorkerDashboard />} />
                          <Route path="/worker/profile" element={<WorkerProfile />} />
                          <Route path="/worker/job-workflows" element={<WorkerJobWorkflowsList />} />
                          <Route path="/worker/job-workflows/:jobWorkflowId" element={<WorkerJobWorkflowDetail />} />
                          <Route path="/worker/steps" element={<WorkerStepsList />} />
                          <Route path="/worker/steps/:stepId" element={<WorkerStepDetail />} />
                          <Route path="/worker/assets" element={<WorkerAssets />} />
                          <Route path="/worker/forms" element={<WorkerForms />} />
                          <Route path="/worker/forms/:formId" element={<WorkerFormDetail />} />

                          {/* Catch all route - 404 with Layout */}
                          <Route path="*" element={<NotFound />} />
                        </Route>

                        <Route path="/" element={<Navigate to="/login" replace />} />
                      </Routes>
                      </Suspense>
                    </RouteErrorBoundary>
                    <GlobalModal />
                  </CompanyRoleProvider>
                </NotificationProvider>
              </SubscriptionProvider>
            </CurrencyProvider>
          </Router>
        </AuthProvider>
      </GlobalModalOuterContextProvider>
    </GlobalSnackbarProvider>
  );
}

export default App;
