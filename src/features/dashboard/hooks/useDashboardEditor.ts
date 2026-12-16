// Executive Dashboard, Teilauftrag 5 (Auftrag 074): Bearbeitungsmodus mit Arbeitskopie. Kennt
// Supabase nicht: Die Speicherfunktion kommt von außen (Form von `useDashboardPreferences`).
// Kein Autosave; Fehler und Konflikt behalten den Entwurf; beim Speichern sind Aktionen gesperrt.
import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_TILES, type DashboardConfig } from '../model/dashboardConfig';
import { validateDashboardConfig } from '../model/dashboardValidation';
import type { PreferencesState } from '../model/defaultDashboard';
import { isSameConfig, saveErrorMessage } from './dashboardEditorReducer';
import { useDashboardEditorHistory } from './useDashboardEditorHistory';
import { useDashboardDraftActions } from './useDashboardDraftActions';
import { useLeaveGuard } from './useLeaveGuard';
import type { SaveResult } from './useDashboardPreferences';

export interface EditorPreferences {
  state: PreferencesState | null;
  isSaving: boolean;
  save: (config: DashboardConfig) => Promise<SaveResult>;
  reloadServerVersion: () => Promise<void>;
}

type SaveError = Extract<SaveResult, { ok: false }>['error'];

export type SaveStatus =
  | { kind: 'idle' }
  | { kind: 'gespeichert' }
  | { kind: 'fehler'; message: string; error: SaveError };

/** Ansagetext mit Zähler: derselbe Text wird erneut vorgelesen, wenn `seq` wechselt. */
export interface Announcement {
  text: string;
  seq: number;
}

export function useDashboardEditor(preferences: EditorPreferences) {
  const { state } = preferences;
  const [mode, setMode] = useState<'ansicht' | 'bearbeiten'>('ansicht');
  const [draft, setDraft] = useState<DashboardConfig | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>({ kind: 'idle' });
  const [conflict, setConflict] = useState(false);
  // Revision, zu der „Serveransicht laden“ den Entwurf freigegeben hat; eine weitere hebt sie auf.
  const [loadedRev, setLoadedRev] = useState<number | null>(null);
  const [loadPending, setLoadPending] = useState(false);
  const [takeServer, setTakeServer] = useState(false);
  // Stand der Serverfassung beim Start der Bearbeitung: der Entwurf gehört zu dieser Revision.
  const [snapshot, setSnapshot] = useState<{ config: DashboardConfig; revision: number } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [announcement, setAnnouncement] = useState<Announcement>({ text: '', seq: 0 });

  const history = useDashboardEditorHistory();

  const draftRef = useRef<DashboardConfig | null>(null);
  const savingRef = useRef(false);
  const reloadingRef = useRef(false);
  const lockedRef = useRef(false);
  const mountedRef = useRef(true);
  lockedRef.current = preferences.isSaving || savingRef.current || reloadingRef.current;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const announce = useCallback((text: string) => {
    setAnnouncement((previous) => ({ text, seq: previous.seq + 1 }));
  }, []);

  const commit = useCallback((next: DashboardConfig | null) => {
    draftRef.current = next;
    setDraft(next);
  }, []);

  const base = snapshot?.config ?? null;
  const editing = mode === 'bearbeiten';
  const dirty = editing && draft !== null && base !== null && !isSameConfig(draft, base);
  const locked = preferences.isSaving || saving || reloading;
  const canStart = state !== null && state.canSave;

  const startEditing = useCallback(() => {
    if (!state || !state.canSave || lockedRef.current) return;
    commit(state.config);
    history.initHistory(state.config);
    setSnapshot({ config: state.config, revision: state.revision });
    setMode('bearbeiten');
    setSaveStatus({ kind: 'idle' });
    setConflict(false);
    setLoadedRev(null);
    announce(
      'Bearbeitungsmodus. Du bearbeitest eine Arbeitskopie; gespeichert wird erst mit „Speichern“.',
    );
  }, [state, commit, history, announce]);

  const leaveEditing = useCallback(() => {
    commit(null);
    history.clearHistory();
    setMode('ansicht');
    setConflict(false);
    setLoadedRev(null);
  }, [commit, history]);

  const cancel = useCallback(() => {
    if (lockedRef.current || !draftRef.current) return;
    leaveEditing();
    setSaveStatus({ kind: 'idle' });
    announce('Änderungen verworfen. Die gespeicherte Ansicht ist wieder aktiv.');
  }, [leaveEditing, announce]);

  const serverLoaded = loadedRev !== null && state?.revision === loadedRev;
  const foreign =
    editing && snapshot !== null && state !== null && state.revision !== snapshot.revision;
  const reportConflict = useCallback(() => {
    const error: SaveError = { kind: 'konflikt' };
    const message = saveErrorMessage(error);
    setConflict(true);
    setSaveStatus({ kind: 'fehler', message, error });
    announce(message);
  }, [announce]);

  useEffect(() => {
    if (loadPending && state) {
      setLoadPending(false);
      setLoadedRev(state.revision);
    } else if (loadedRev !== null && foreign && !serverLoaded && !saving) {
      setLoadedRev(null);
      reportConflict();
    } else if (foreign && !saving && !serverLoaded && !takeServer && !conflict) reportConflict();
  }, [
    loadPending,
    state,
    loadedRev,
    foreign,
    serverLoaded,
    saving,
    takeServer,
    conflict,
    reportConflict,
  ]);

  const actions = useDashboardDraftActions({
    draftRef,
    lockedRef,
    history,
    commit,
    announce,
  });

  const canUndo = editing && !locked && history.canUndo;
  const canRedo = editing && !locked && history.canRedo;

  const undo = useCallback((): void => {
    if (lockedRef.current) return;
    const target = history.undo();
    if (!target) return;
    commit(target);
    announce('Aktion rückgängig gemacht.');
  }, [history, commit, announce]);

  const redo = useCallback((): void => {
    if (lockedRef.current) return;
    const target = history.redo();
    if (!target) return;
    commit(target);
    announce('Aktion wiederholt.');
  }, [history, commit, announce]);

  const save = useCallback(async (): Promise<boolean> => {
    const current = draftRef.current;
    if (!current || lockedRef.current) return false;
    if (foreign && !serverLoaded) {
      reportConflict();
      return false;
    }
    const check = validateDashboardConfig(current);
    if (!check.ok) {
      const error: SaveError = { kind: 'ungueltig', detail: '' };
      const message = saveErrorMessage(error);
      setSaveStatus({ kind: 'fehler', message, error });
      announce(message);
      return false;
    }
    savingRef.current = true;
    lockedRef.current = true;
    setSaving(true);
    setSaveStatus({ kind: 'idle' });
    try {
      const result = await preferences.save(current);
      if (!mountedRef.current) return false;
      if (result.ok) {
        leaveEditing();
        setSaveStatus({ kind: 'gespeichert' });
        announce('Gespeichert.');
        return true;
      }
      const message = saveErrorMessage(result.error);
      setSaveStatus({ kind: 'fehler', message, error: result.error });
      setConflict(result.error.kind === 'konflikt' || serverLoaded);
      if (result.error.kind === 'konflikt') setLoadedRev(null);
      announce(message);
      return false;
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  }, [preferences, leaveEditing, announce, foreign, serverLoaded, reportConflict]);

  const reloadOrReport = useCallback(async (): Promise<boolean> => {
    reloadingRef.current = true;
    lockedRef.current = true;
    setReloading(true);
    try {
      await preferences.reloadServerVersion();
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      return mountedRef.current;
    } catch {
      if (!mountedRef.current) return false;
      const error: SaveError = { kind: 'technisch' };
      const message =
        'Die aktuelle Serveransicht konnte nicht geladen werden. Dein Entwurf bleibt erhalten.';
      setSaveStatus({ kind: 'fehler', message, error });
      announce(message);
      return false;
    } finally {
      reloadingRef.current = false;
      if (mountedRef.current) setReloading(false);
    }
  }, [preferences, announce]);

  const loadServerVersion = useCallback(async (): Promise<void> => {
    if (lockedRef.current) return;
    if (!(await reloadOrReport())) return;
    setLoadPending(true);
    announce('Aktuelle Serveransicht geladen. Dein Entwurf bleibt erhalten.');
  }, [reloadOrReport, announce]);

  const takeServerVersion = useCallback(async (): Promise<void> => {
    if (lockedRef.current) return;
    if (!(await reloadOrReport())) return;
    setTakeServer(true);
  }, [reloadOrReport]);

  useEffect(() => {
    if (!takeServer || !state) return;
    setTakeServer(false);
    setSnapshot({ config: state.config, revision: state.revision });
    setConflict(false);
    setLoadedRev(null);
    setSaveStatus({ kind: 'idle' });
    if (!state.canSave) {
      commit(null);
      setMode('ansicht');
      announce(
        'Serverfassung übernommen. Die Fassung stammt aus einer neueren Version und ist nur lesbar.',
      );
      return;
    }
    commit(state.config);
    history.initHistory(state.config);
    announce('Serverfassung übernommen. Dein Entwurf wurde verworfen.');
  }, [takeServer, state, commit, history, announce]);

  const discardDraft = useCallback(() => {
    leaveEditing();
    setSaveStatus({ kind: 'idle' });
  }, [leaveEditing]);
  const guard = useLeaveGuard({ dirty, lockedRef, save, discard: discardDraft });

  return {
    mode,
    draft,
    dirty,
    locked,
    canStart,
    canUndo,
    canRedo,
    atMax: draft !== null && draft.tiles.length >= MAX_TILES,
    saveStatus,
    conflict,
    serverLoaded,
    announcement,
    leaveRequest: guard.leaveRequest,
    leaving: guard.leaving,
    startEditing,
    cancel,
    undo,
    redo,
    addTile: actions.addTile,
    updateTile: actions.updateTile,
    removeTile: actions.removeTile,
    moveTile: actions.moveTile,
    moveTileTo: actions.moveTileTo,
    resetToDefault: actions.resetToDefault,
    applyPreset: actions.applyPreset,
    setStartFilters: actions.setStartFilters,
    save,
    loadServerVersion,
    takeServerVersion,
    requestLeave: guard.requestLeave,
    leaveSave: guard.leaveSave,
    leaveDiscard: guard.leaveDiscard,
    leaveStay: guard.leaveStay,
  };
}
