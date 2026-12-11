import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <section className="notfound">
      <img src="/brand/mark-a-konark-sun.svg" alt="" width="96" />
      <h1>Page not found</h1>
      <p>The page you are looking for has moved or does not exist.</p>
      <Link to="/" className="btn btn--primary">Back to home</Link>
    </section>
  );
}
