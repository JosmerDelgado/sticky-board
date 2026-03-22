import type { NextPageContext } from 'next';

interface ErrorProps {
  statusCode: number;
}

function Error({ statusCode }: ErrorProps) {
  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>{statusCode}</h1>
      <p>{statusCode === 404 ? 'Page not found' : 'Server error'}</p>
    </main>
  );
}

Error.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res ? res.statusCode : err ? (err as any).statusCode : 404;
  return { statusCode };
};

export default Error;
