import React, { useEffect, useRef, useState } from 'react';
import { Button, CodeBlock, Inline, Lozenge, SectionMessage, Select, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

import type { LozengeAppearance, TriageResult } from '../engine/types';

interface SampleOption {
  id: string;
  title: string;
}

interface SamplesResponse {
  ok: boolean;
  samples?: SampleOption[];
}

interface TriageResponse {
  ok: boolean;
  error?: string;
  triage?: TriageResult;
}

interface PostResponse {
  ok: boolean;
  error?: string;
  detail?: string;
}

const LIVE = 'live';

export const Panel = ({ issueKey }: { issueKey: string }) => {
  const [sampleId, setSampleId] = useState<string>(LIVE);
  const [samples, setSamples] = useState<SampleOption[]>([]);
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [postDetail, setPostDetail] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const loadSamples = async () => {
      try {
        const result = (await invoke('listSamples', {})) as SamplesResponse;
        if (!cancelled && result.ok && result.samples) setSamples(result.samples);
      } catch {
        if (!cancelled) setSamples([]);
      }
    };
    void loadSamples();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const current = ++requestId.current;
    const load = async () => {
      setLoading(true);
      setError(null);
      setPostDetail(null);
      try {
        const payload = sampleId === LIVE ? {} : { sampleId };
        const result = (await invoke('triage', payload)) as TriageResponse;
        if (current !== requestId.current) return;
        if (!result.ok || !result.triage) {
          setTriage(null);
          setError(result.error ?? 'Night Ledger could not read this work item.');
        } else {
          setTriage(result.triage);
        }
      } catch {
        if (current !== requestId.current) return;
        setTriage(null);
        setError('Night Ledger could not reach the app. Reload the work item.');
      } finally {
        if (current === requestId.current) setLoading(false);
      }
    };
    void load();
  }, [issueKey, sampleId]);

  const post = async () => {
    setPosting(true);
    setPostDetail(null);
    try {
      const result = (await invoke('postShiftNote', {})) as PostResponse;
      setPostDetail(result.ok ? (result.detail ?? 'Shift note posted.') : (result.error ?? 'The shift note was not posted.'));
    } catch {
      setPostDetail('Night Ledger could not post the shift note. Reload the work item and try again.');
    } finally {
      setPosting(false);
    }
  };

  const options = [
    { label: 'This work item', value: LIVE },
    ...samples.map((sample) => ({ label: `Fictional preview: ${sample.title}`, value: sample.id })),
  ];
  const selected = options.find((option) => option.value === sampleId) ?? options[0];

  return (
    <Stack space="space.200">
      <Text weight="bold">Night Ledger</Text>
      <Text>
        Reads this work item and calls the incident class, the exposure, the missing facts, and the next checks. It
        does not change rates, inventory, or reservations. A shift note is posted only when you use the button.
      </Text>
      <Select
        appearance="default"
        options={options}
        value={selected}
        onChange={(option) => {
          if (!option || Array.isArray(option) || typeof option.value !== 'string') return;
          setSampleId(option.value);
        }}
        placeholder="Choose what to read"
      />
      {loading ? <Spinner size="medium" label="Reading the work item" /> : null}
      {error ? (
        <SectionMessage appearance="error" title="Night Ledger could not make a call">
          <Text>{error}</Text>
        </SectionMessage>
      ) : null}
      {triage && !loading ? <TriageBody triage={triage} posting={posting} postDetail={postDetail} onPost={() => void post()} /> : null}
    </Stack>
  );
};

const TriageBody = ({
  triage,
  posting,
  postDetail,
  onPost,
}: {
  triage: TriageResult;
  posting: boolean;
  postDetail: string | null;
  onPost: () => void;
}) => {
  const preview = triage.source === 'fictional-preview';
  return (
    <Stack space="space.200">
      {preview ? (
        <SectionMessage appearance="information" title="Fictional preview">
          <Text>This text is built into the app. Nothing was read from this work item, and nothing will be written.</Text>
        </SectionMessage>
      ) : null}
      {triage.call === 'insufficient' ? (
        <SectionMessage appearance="warning" title="Not enough to call">
          <Text>
            The work item does not contain enough incident language. Ask for the missing facts, or preview a fictional
            incident to see a finished call.
          </Text>
        </SectionMessage>
      ) : null}
      {triage.call === 'split' ? (
        <SectionMessage appearance="warning" title="Split call">
          <Text>Two classes are close. Do not treat the leading class as settled until the first check says which it is.</Text>
        </SectionMessage>
      ) : null}
      <Inline space="space.100" shouldWrap alignBlock="center">
        <Lozenge appearance={triage.call === 'firm' ? 'success' : triage.call === 'insufficient' ? 'new' : 'moved'}>
          {triage.callLabel}
        </Lozenge>
        <Lozenge appearance={triage.exposureAppearance as LozengeAppearance}>{triage.exposureLabel}</Lozenge>
        {triage.className ? <Lozenge appearance="default">{triage.className}</Lozenge> : null}
      </Inline>
      <Text weight="semibold">{triage.summaryLine}</Text>
      <Text>{triage.exposureReason}</Text>
      <Text>{triage.owner ? `Owner: ${triage.owner}` : 'Owner: unassigned until the class is known.'}</Text>
      {triage.truncated ? (
        <Text>The work item was longer than Night Ledger reads. The call uses the opening of that text and the latest comments.</Text>
      ) : null}
      <Text weight="semibold">Facts</Text>
      <Stack space="space.050">
        {triage.facts.map((fact) => (
          <Text key={fact.id}>
            {fact.label}
            {fact.required ? ' (needed)' : ''}: {fact.value ?? 'Missing'}
          </Text>
        ))}
      </Stack>
      <Text weight="semibold">Playbook</Text>
      <Stack space="space.050">
        {triage.playbook.map((step, index) => (
          <Text key={`${index}-${step.slice(0, 24)}`}>{index + 1}. {step}</Text>
        ))}
      </Stack>
      {triage.questions.length > 0 ? (
        <Stack space="space.050">
          <Text weight="semibold">Still ask</Text>
          {triage.questions.map((question) => (
            <Text key={question}>{question}</Text>
          ))}
        </Stack>
      ) : null}
      <Text weight="semibold">Reply to the property</Text>
      <CodeBlock language="text" text={triage.propertyReply} showLineNumbers={false} shouldWrapLongLines />
      <Text weight="semibold">Shift note</Text>
      <CodeBlock language="text" text={triage.shiftNote} showLineNumbers={false} shouldWrapLongLines />
      <Text weight="semibold">Signal points</Text>
      <Text>These points count phrases in the text. They are not a probability.</Text>
      {triage.scores.length === 0 ? <Text>No incident language matched.</Text> : null}
      <Stack space="space.050">
        {triage.scores.map((score) => (
          <Text key={score.id}>
            {score.name}: {score.points} — {score.signals.join('; ')}
          </Text>
        ))}
      </Stack>
      {preview ? (
        <Text>Posting is off during a fictional preview. Switch back to this work item to write the shift note.</Text>
      ) : (
        <Button appearance="primary" onClick={onPost} isDisabled={posting}>
          {posting ? 'Posting…' : 'Post shift note'}
        </Button>
      )}
      {postDetail ? (
        <SectionMessage appearance={postDetail.startsWith('Comment') ? 'success' : 'warning'} title="Shift note">
          <Text>{postDetail}</Text>
        </SectionMessage>
      ) : null}
    </Stack>
  );
};
