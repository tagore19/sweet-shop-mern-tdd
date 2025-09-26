import React, {useEffect, useState} from 'react';
import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1' });
export default function App(){
  const [sweets, setSweets] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ fetchSweets(); }, []);
  async function fetchSweets(){
    setLoading(true);
    const res = await api.get('/sweets');
    setSweets(res.data);
    setLoading(false);
  }
  return (
    <div className="container mt-4">
      <h2>Sweet Shop</h2>
      {loading ? <p>Loading...</p> : (
        <table className="table">
          <thead><tr><th>id</th><th>Name</th><th>Category</th><th>Price</th><th>Qty</th></thead>
          <tbody>
            {sweets.map(s=>(
              <tr key={s._id}>
                <td>{s._id}</td><td>{s.name}</td><td>{s.category}</td><td>{s.price}</td><td>{s.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
