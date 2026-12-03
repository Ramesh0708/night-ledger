import React from 'react';
import ForgeReconciler, { Spinner, Stack, useProductContext } from '@forge/react';

import { ContextPanel } from './context-panel';
import { Desk } from './desk';
import { Panel } from './panel';

const App = () => {
  const context = useProductContext();
  if (!context) {
    return (
      <Stack space="space.100" alignInline="center">
        <Spinner size="medium" label="Opening Night Ledger" />
      </Stack>
    );
  }

  const type = String(context.extension?.type ?? '');
  const issueKey = typeof context.extension?.issue?.key === 'string' ? context.extension.issue.key : '';
  const projectKey = typeof context.extension?.project?.key === 'string' ? context.extension.project.key : '';

  if (type === 'jira:projectPage') return <Desk projectKey={projectKey} />;
  if (type === 'jira:issueContext') return <ContextPanel issueKey={issueKey} />;
  return <Panel issueKey={issueKey} />;
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
