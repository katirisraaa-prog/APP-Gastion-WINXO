import { Routes, Route } from 'react-router-dom';
import StationList from './components/StationList';
import StationDashboard from './components/StationDashboard';

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<StationList />} />
            <Route path="/station/:id" element={<StationDashboard />} />
        </Routes>
    );
}
