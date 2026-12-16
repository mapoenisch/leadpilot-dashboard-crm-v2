// Executive Dashboard V2 (Auftrag 168 / P13c §2.3 Nr. 17):
// Nachgeladene (lazy) Alarm-Seite unter /dashboard/alarme.

import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOrganization } from '@/auth/organizationContext';
import { PageShell } from '@/components/layout/PageShell';
import { AlarmList } from '../components/alarms/AlarmList';

export function DashboardAlarmsPage() {
  const { session } = useOrganization();
  const isAdmin = session?.role === 'admin';

  return (
    <PageShell
      title="Dashboard-Alarme"
      eyebrow="Dashboard"
      description="Übersicht aller serverseitigen Schwellenwert-Warnungen und kritischen Alarmmeldungen."
      testId="dashboard-alarms-page"
      actions={
        isAdmin ? (
          <Link
            to="/admin/alarme"
            data-testid="link-admin-alarms"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-raised px-3 py-1.5 text-xs font-medium text-primary hover:bg-surface transition-colors"
          >
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            Verwaiste Regeln (Admin)
          </Link>
        ) : undefined
      }
    >
      <AlarmList />
    </PageShell>
  );
}

export default DashboardAlarmsPage;
