import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

type PrivateRouteProps = {
  children: JSX.Element
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default PrivateRoute
