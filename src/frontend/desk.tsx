import React, { useCallback, useEffect, useState } from 'react';
import { Box, Button, Inline, Lozenge, Spinner, Stack, Text } from '@forge/react';
import { invoke, router } from '@forge/bridge';

import type { DeskRow, LozengeAppearance } from '../engine/types';

interface DeskResponse {
  ok: boolean;
  error?: string;
  projectKey?: string;
  capped?: boolean;
  rows?: DeskRow[];
}

export const Desk = ({ projectKey }: { projectKey: string }) => {
  const [rows, setRows] = useState<DeskRow[]>([]);
  const [capped, setCapped] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = (await invoke('desk', {})) as DeskResponse;
      if (!result.ok || !result.rows) {
        setError(result.error ?? 'Night Ledger could not read this project.');
        setRows([]);
        return;
      }
      setRows(result.rows);
      setCapped(Boolean(result.capped));
    } catch {
      setError('Night Ledger could not reach the app. Try Refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, projectKey]);

  const counts = rows.reduce<Record<string, number>>((acc, row) => {
    acc[row.exposureLabel] = (acc[row.exposureLabel] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <Stack space="space.200">
      <Text weight="bold">Night Ledger</Text>
      <Text>
        Unresolved work items in {projectKey || 'this project'}, newest update first. The desk reads the summary and
        the description. The work item panel also reads the latest comments. Counts below are only for this page.
      </Text>
      <Button appearance="default" onClick={() => void load()} isDisabled={loading}>
        Refresh
      </Button>
      {loading ? <Spinner size="medium" label="Reading the queue" /> : null}
      {error ? <Text>{error}</Text> : null}
      {!loading && !error && rows.length === 0 ? (
        <Text>No unresolved work items in this project. Create one, paste a fictional incident from the README, then refresh.</Text>
      ) : null}
      {!loading && rows.length > 0 ? (
        <Text>
          {rows.length} on this page
          {Object.entries(counts)
            .map(([label, count]) => ` · ${label} ${count}`)
            .join('')}
          {capped ? '. More unresolved work items exist beyond these 12.' : '.'}
        </Text>
      ) : null}
      <Stack space="space.150">
        {rows.map((row) => (
          <Box key={row.key} padding="space.150" backgroundColor="color.background.neutral">
          <Stack space="space.050">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Text weight="semibold">
                {row.key} · {row.status}
              </Text>
              <Lozenge appearance={row.exposureAppearance as LozengeAppearance}>{row.exposureShort}</Lozenge>
            </Inline>
            <Text>{row.summary}</Text>
            <Text>
              {row.callLabel}
              {row.className ? ` · ${row.className}` : ''} · {row.missingCount} missing
            </Text>
            <Text>Next check: {row.nextCheck}</Text>
            <Button appearance="subtle" onClick={() => void router.navigate(`/browse/${row.key}`)}>
              Open work item
            </Button>
          </Stack>
          </Box>
        ))}
      </Stack>
    </Stack>
  );
};
