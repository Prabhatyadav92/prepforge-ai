import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';

export default function ModulePlaceholderPage({ phase, title, description }) {
  return (
    <Card className="mx-auto max-w-2xl py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-purpleSoft text-brand-purple ring-1 ring-purple-500/30">
        <Layers className="h-6 w-6" />
      </div>
      <Badge tone="purple">{phase}</Badge>
      <h1 className="mt-3 text-xl font-bold text-theme-text">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-theme-muted">
        {description}
      </p>
      <div className="mt-6">
        <Link to="/dashboard">
          <Button variant="secondary" size="sm">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </Card>
  );
}
