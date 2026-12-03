import React, { useEffect, useState } from 'react';
import { Box, Lozenge, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

import type { LozengeAppearance, TriageResult } from '../engine/types';

interface TriageResponse {
  ok: boolean;
  error?: string;
  triage?: TriageResult;
}

export const ContextPanel = ({ issueKey }: { issueKey: string }) => {
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = (await invoke('triage', {})) as TriageResponse;
        if (cancelled) return;
        if (!result.ok || !result.triage) {
          setError(result.error ?? 'Night Ledger could not read this work item.');
          setTriage(null);
        } else {
          setTriage(result.triage);
        }
      } catch {
        if (!cancelled) setError('Night Ledger could not reach the app. Reload the work item.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [issueKey]);

  if (loading) {
    return <Spinner size="small" label="Reading this work item" />;
  }
  if (error || !triage) {
    return <Text>{error ?? 'Night Ledger has no call for this work item yet.'}</Text>;
  }

  return (
    <Stack space="space.100">
      <Box>
        <Lozenge appearance={triage.exposureAppearance as LozengeAppearance}>{triage.exposureShort}</Lozenge>
      </Box>
      <Text weight="semibold">{triage.summaryLine}</Text>
      <Text>{triage.exposureReason}</Text>
      <Text>Next check: {triage.playbook[0]}</Text>
      {triage.missing.length > 0 ? <Text>Still missing: {triage.missing.join(', ')}.</Text> : null}
      <Text>Open the Night Ledger panel on this work item for the playbook, the reply, and the shift note.</Text>
    </Stack>
  );
};
