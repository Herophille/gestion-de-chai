import { useState, useEffect } from 'react'

function App() {
  const [contenants, setContenants] = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)

  useEffect(() => {
    fetch('/api/contenants')
      .then(r => r.json())
      .then(data => { setContenants(data); setLoading(false) })
      .catch(e  => { setError(e.message); setLoading(false) })
  }, [])

  if (loading) return <p>Chargement…</p>
  if (error)   return <p style={{ color: 'red' }}>Erreur : {error}</p>

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>Gestion de chai</h1>
      <h2>Fûts ({contenants.length})</h2>
      {contenants.length === 0
        ? <p>Aucun fût enregistré.</p>
        : (
          <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>N°</th><th>Contenance</th><th>Vol. actuel</th>
                <th>°TAV</th><th>Emplacement</th><th>État</th>
              </tr>
            </thead>
            <tbody>
              {contenants.map(c => (
                <tr key={c.id}>
                  <td>{c.numero}</td>
                  <td>{c.contenance} L</td>
                  <td>{c.volume_actuel} L</td>
                  <td>{c.degre_actuel ?? '—'}</td>
                  <td>
                    {c.salle
                      ? `${c.salle} / ${c.rangee} / ${c.etage} / ${c.num_emplacement}`
                      : '—'}
                  </td>
                  <td>{c.etat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
    </div>
  )
}

export default App
