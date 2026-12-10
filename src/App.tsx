import { useCallback, useEffect, useState } from 'react';
import { CutsceneEditor } from './components/CutsceneEditor';
import { GameView } from './components/GameView';
import { MainMenu } from './components/MainMenu';
import { PrisonEditor } from './components/PrisonEditor';
import { SavedCutsceneProject, cloneCutsceneClips } from './data/customCutscenes';
import { GameMode, MapDefinition, MapId, SecretNote } from './types/game';

const STORAGE_KEY = 'escapists2_breakout_cleared_v1';
const NOTES_STORAGE_KEY = 'escapists2_secret_notes_v1';
const RANKS_STORAGE_KEY = 'escapists2_best_ranks_v1';

type EscapeRank = 'S' | 'A' | 'B' | 'C';
const RANK_ORDER: Record<EscapeRank, number> = { S: 4, A: 3, B: 2, C: 1 };

export default function App() {
  const [activeMap, setActiveMap] = useState<MapId | null>(null);
  const [activeCustomMap, setActiveCustomMap] = useState<MapDefinition | undefined>(undefined);
  const [editorMap, setEditorMap] = useState<MapDefinition | undefined>(undefined);
  const [showEditor, setShowEditor] = useState(false);
  const [returnToEditor, setReturnToEditor] = useState(false);
  const [showCutsceneEditor, setShowCutsceneEditor] = useState(false);
  const [cutsceneProject, setCutsceneProject] = useState<SavedCutsceneProject | undefined>(undefined);
  const [cutsceneReturnToPrison, setCutsceneReturnToPrison] = useState(false);

  const [escapedMaps, setEscapedMaps] = useState<MapId[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as MapId[]) : [];
    } catch {
      return [];
    }
  });
  const [bestRanks, setBestRanks] = useState<Partial<Record<MapId, EscapeRank>>>(() => {
    try {
      const raw = localStorage.getItem(RANKS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<Record<MapId, EscapeRank>>) : {};
    } catch {
      return {};
    }
  });
  const [collectedNotes, setCollectedNotes] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(escapedMaps));
    } catch {
      // Ignore storage quota errors
    }
  }, [escapedMaps]);

  useEffect(() => {
    try {
      localStorage.setItem(RANKS_STORAGE_KEY, JSON.stringify(bestRanks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bestRanks]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(collectedNotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [collectedNotes]);

  const [gameMode, setGameMode] = useState<GameMode>('standard');
  const [bestModes, setBestModes] = useState<Partial<Record<MapId, GameMode>>>({});

  const handleEscapedMap = useCallback(
    (mapId: MapId, rank?: EscapeRank | null) => {
      setEscapedMaps((prev) => (prev.includes(mapId) ? prev : [...prev, mapId]));
      setBestModes((prev) => ({ ...prev, [mapId]: gameMode }));
      if (rank) {
        setBestRanks((prev) => {
          const cur = prev[mapId];
          if (!cur || RANK_ORDER[rank] > RANK_ORDER[cur]) {
            return { ...prev, [mapId]: rank };
          }
          return prev;
        });
      }
    },
    [gameMode]
  );

  const handleCollectNote = useCallback((note: SecretNote) => {
    setCollectedNotes((prev) => (prev.includes(note.id) ? prev : [...prev, note.id]));
  }, []);

  if (activeMap) {
    return (
      <GameView
        mapId={activeMap}
        customMap={activeCustomMap}
        collectedNotes={collectedNotes}
        onCollectNote={handleCollectNote}
        onReturnToEditor={
          returnToEditor && activeCustomMap
            ? () => {
                setEditorMap(activeCustomMap);
                setActiveMap(null);
                setActiveCustomMap(undefined);
                setReturnToEditor(false);
                setShowEditor(true);
              }
            : undefined
        }
        onExitToMenu={() => {
          setActiveMap(null);
          setActiveCustomMap(undefined);
          setReturnToEditor(false);
          setShowEditor(false);
        }}
        onEscapedMap={handleEscapedMap}
      />
    );
  }

  if (showCutsceneEditor) {
    return (
      <CutsceneEditor
        initialProject={cutsceneProject}
        attachedModeLabel={cutsceneReturnToPrison ? 'Prison' : undefined}
        onAttachToPrison={
          cutsceneReturnToPrison && editorMap
            ? (saved) => {
                const clips = cloneCutsceneClips(saved.clips);
                setEditorMap({
                  ...editorMap,
                  customIntroClips: saved.kind === 'intro' ? clips : editorMap.customIntroClips,
                  customEscapeClips: saved.kind === 'escape' ? clips : editorMap.customEscapeClips,
                });
                setShowCutsceneEditor(false);
                setCutsceneReturnToPrison(false);
                setShowEditor(true);
              }
            : undefined
        }
        onExit={() => {
          setShowCutsceneEditor(false);
          if (cutsceneReturnToPrison) {
            setCutsceneReturnToPrison(false);
            setShowEditor(true);
          }
        }}
      />
    );
  }

  if (showEditor) {
    return (
      <PrisonEditor
        initialMap={editorMap}
        onExitToMenu={() => {
          setShowEditor(false);
          setEditorMap(undefined);
        }}
        onOpenCutsceneEditor={(currentMap, kind) => {
          setEditorMap(currentMap);
          const existingClips =
            kind === 'intro' ? currentMap.customIntroClips : currentMap.customEscapeClips;
          setCutsceneProject({
            id: '',
            title: `${currentMap.name} ${kind === 'intro' ? 'Intro' : 'Escape'}`,
            kind,
            theme: currentMap.theme,
            clips:
              existingClips && existingClips.length > 0
                ? cloneCutsceneClips(existingClips)
                : [
                    {
                      shot: kind === 'intro' ? 'cell_lockup' : 'freedom_horizon',
                      title: kind === 'intro' ? 'Lockdown Arrival' : 'Breakout Victory',
                      speaker: kind === 'intro' ? 'Warden' : 'You',
                      speakerRole: kind === 'intro' ? 'warden' : 'inmate',
                      speakerColor: kind === 'intro' ? '#ef4444' : '#34d399',
                      dialogue:
                        kind === 'intro'
                          ? `Welcome to ${currentMap.name}. No inmate leaves here alive!`
                          : `Escaped ${currentMap.name} against all odds!`,
                      duration: 4.0,
                      effect: kind === 'intro' ? 'siren' : 'confetti',
                      soundCue: kind === 'intro' ? 'alarm' : 'victory',
                      cameraZoom: 1,
                      cameraPanX: 0,
                    },
                  ],
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
          setCutsceneReturnToPrison(true);
          setShowEditor(false);
          setShowCutsceneEditor(true);
        }}
        onPlaytest={(customMap) => {
          setEditorMap(customMap);
          setActiveCustomMap(customMap);
          setActiveMap(customMap.id);
          setReturnToEditor(true);
          setShowEditor(false);
        }}
      />
    );
  }

  return (
    <MainMenu
      escapedMaps={escapedMaps}
      bestRanks={bestRanks}
      bestModes={bestModes}
      gameMode={gameMode}
      onChangeGameMode={setGameMode}
      collectedNotes={collectedNotes}
      onStartMap={(id) => {
        setActiveCustomMap(undefined);
        setReturnToEditor(false);
        setActiveMap(id);
      }}
      onStartCustomMap={(customMap) => {
        setActiveCustomMap(customMap);
        setReturnToEditor(false);
        setActiveMap(customMap.id);
      }}
      onOpenEditor={(mapToEdit) => {
        setEditorMap(mapToEdit);
        setShowEditor(true);
      }}
      onOpenCutsceneEditor={() => {
        setCutsceneProject(undefined);
        setCutsceneReturnToPrison(false);
        setShowCutsceneEditor(true);
      }}
    />
  );
}
