import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import NewFicha from './pages/NewFicha';
import Result from './pages/Result';
import MyFichas from './pages/MyFichas';
import Classes from './pages/Classes';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/nueva-ficha" element={<NewFicha />} />
      <Route path="/ficha/:id" element={<Result />} />
      <Route path="/ficha/:id/editar" element={<NewFicha />} />
      <Route path="/mis-fichas" element={<MyFichas />} />
      <Route path="/clases" element={<Classes />} />
    </Routes>
  );
}
