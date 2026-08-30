import { useAuth } from "./AuthContext";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children , allowedRoles })=>{
    
    const {user , loading , token} = useAuth();
    
    if(loading === true){
    return <h1>spinner</h1>//temporary spinner , i will change it and i will add my spinner 
    }

    if(!token){
        return <Navigate to="/login" replace />
    }

    if(allowedRoles && !allowedRoles.includes(user?.role)){
        return <Navigate to="/unauthorized" replace />
    }

    return children;
}

export default ProtectedRoute