import { useNavigate } from 'react-router-dom';
export default function NotFound({ onMenu }) {
  const navigate = useNavigate();
  return <main className="not-found"><div><p className="eyebrow">404</p><h1>Page not found</h1><p>The page you requested does not exist.</p><button className="button primary" onClick={()=>navigate('/')}>Return to dashboard</button></div></main>;
}
