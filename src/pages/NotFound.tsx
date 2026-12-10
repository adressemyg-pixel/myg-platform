import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/layouts';
import { Button } from '../components/ui';

export default function NotFound() {
  return (
    <PublicLayout>
      <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-[11px] uppercase tracking-[0.24em] text-gold-600">Error 404</p>
        <h1 className="display mt-4 text-5xl text-myg-900">This page is not in the record.</h1>
        <p className="mt-4 max-w-md text-[14px] text-myg-900/60">
          The address may be wrong, or the document was moved. Return to the public website or to
          your workspace.
        </p>
        <div className="mt-7 flex gap-2">
          <Link to="/">
            <Button variant="secondary">Public website</Button>
          </Link>
          <Link to="/portal">
            <Button>My workspace</Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
