import { createBrowserRouter , Link } from "react-router-dom";
import ProtectedRoute from "../context/ProtectedRoute.jsx";
import {AuthForm} from "../components/AuthForm.jsx"
import CandidateDashboard from "../pages/CandidateDashboard.jsx";
import JobDetails from "../components/JobDetails.jsx";
import ResumeUpload from "../components/ResumeUpload.jsx";
import RecruiterDashboard from "../pages/RecruiterDashboard.jsx";
import JobForm from "../components/JobForm.jsx";
import NavItem from "../components/Sidebar.jsx"

const AppRouter = createBrowserRouter([
  {
    path: "/",
    element: <h1>index page</h1>,
  },
  {
    path: "/login" ,
    element: <AuthForm mode="login" />,
  },
  {
    path: "/register" , 
    element: <AuthForm mode="register" />,
  },
  {
    path : "/recruiter/dashboard",
    element : <ProtectedRoute allowedRoles={["recruiter"]}><NavItem></NavItem><RecruiterDashboard/></ProtectedRoute>
  },
  {
    path : "/candidate/dashboard",
    element : <ProtectedRoute allowedRoles={["candidate"]}><CandidateDashboard/></ProtectedRoute>
  },
  {
    path : "/resume/upload",
    element : <ProtectedRoute allowedRoles={["candidate"]}><ResumeUpload/></ProtectedRoute>
  },
  {
    path : "/applications",
    element : <ProtectedRoute allowedRoles={["candidate"]}><h1 className="text-indigo-500">My Applications Page</h1></ProtectedRoute>
  },
  {
    path : "/jobs/:id",
    element : <ProtectedRoute allowedRoles={["candidate"]}><JobDetails/></ProtectedRoute>
  },
  {
    path : "/jobs/create",
    element : <ProtectedRoute allowedRoles={["recruiter"]}><JobForm/></ProtectedRoute>
  },
  {
    path:"/unauthorized",
    element:<h1>unauthorized</h1>
  },
  {
    path : "*",
    element:<>
    <h1>404 page not found</h1>
    <Link to="/login"><button>Go to Login</button></Link>
    </>
  }  
])

export default AppRouter
