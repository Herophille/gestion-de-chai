import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './toast';
import Layout from './components/Layout';

import Dashboard    from './pages/Dashboard';
import FutsList     from './pages/futs/FutsList';
import FutDetail    from './pages/futs/FutDetail';
import FutForm      from './pages/futs/FutForm';
import ProduitsList from './pages/produits/ProduitsList';
import ProduitForm  from './pages/produits/ProduitForm';
import Entonnage    from './pages/operations/Entonnage';
import Transfert    from './pages/operations/Transfert';
import Deplacement  from './pages/operations/Deplacement';
import Assemblage   from './pages/operations/Assemblage';
import Inventaire   from './pages/operations/Inventaire';
import OperationsList from './pages/operations/OperationsList';
import CuveesList   from './pages/cuvees/CuveesList';
import CuveeDetail  from './pages/cuvees/CuveeDetail';
import Parametres   from './pages/parametres/Parametres';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index                             element={<Dashboard />} />
            <Route path="futs"                       element={<FutsList />} />
            <Route path="futs/nouveau"               element={<FutForm />} />
            <Route path="futs/:id"                   element={<FutDetail />} />
            <Route path="futs/:id/modifier"          element={<FutForm />} />
            <Route path="produits"                   element={<ProduitsList />} />
            <Route path="produits/nouveau"           element={<ProduitForm />} />
            <Route path="operations"                 element={<OperationsList />} />
            <Route path="operations/entonnage"       element={<Entonnage />} />
            <Route path="operations/transfert"       element={<Transfert />} />
            <Route path="operations/deplacement"     element={<Deplacement />} />
            <Route path="operations/assemblage"      element={<Assemblage />} />
            <Route path="operations/inventaire"      element={<Inventaire />} />
            <Route path="cuvees"                     element={<CuveesList />} />
            <Route path="cuvees/:id"                 element={<CuveeDetail />} />
            <Route path="parametres"                 element={<Parametres />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
