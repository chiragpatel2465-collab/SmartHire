import './App.css'
import AppRouter from './routes/AppRouter';

import { RouterProvider } from 'react-router-dom';

function App() {
  return (
    <>
    <div className="w-full h-screen flex items-center justify-center">
    <RouterProvider router={AppRouter} />
    </div>
    </>
  )
}

export default App
