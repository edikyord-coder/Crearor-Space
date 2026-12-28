import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import JSZip from 'jszip';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  limit,
} from 'firebase/firestore';
import {
  Play,
  Save,
  Download,
  Upload,
  FilePlus2,
  FolderPlus,
  Trash2,
  Edit3,
  Folder,
  FileCode2,
  Terminal,
  Eye,
  Bug,
  Sun,
  Moon,
  X,
  AlertCircle,
  PanelLeft,
  CheckCircle2,
  Globe,
  Lock,
  Copy,
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  buildSandboxedHtmlDocument,
  getStarterFilesForLanguage,
  inferLanguageFromFilename,
  makeSafeId,
} from '../lib/studioUtils';
import type { StudioFile, StudioProject, SupportedLanguage } from '../types';

interface ConsoleEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error' | 'system';
  text: string;
  timestamp: string;
}

interface DeveloperStudioProps {
  initialProject?: StudioProject | null;
}

const LANGUAGES: Array<{ value: SupportedLanguage; label: string; mode: 'browser' | 'server' }> = [
  { value: 'html', label: 'HTML / CSS / JS', mode: 'browser' },
  { value: 'javascript', label: 'JavaScript', mode: 'browser' },
  { value: 'typescript', label: 'TypeScript', mode: 'server' },
  { value: 'python', label: 'Python', mode: 'server' },
  { value: 'c', label: 'C', mode: 'server' },
  { value: 'cpp', label: 'C++', mode: 'server' },
];

export function DeveloperStudio({ initialProject = null }: DeveloperStudioProps) {
  const { user, capabilities, openAuthModal } = useAuth();
  const [savedProjects, setSavedProjects] = useState<StudioProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(initialProject?.id ?? null);
  const [projectName, setProjectName] = useState(initialProject?.name || 'interactive-canvas');
  const [projectLanguage, setProjectLanguage] = useState<SupportedLanguage>(initialProject?.language || 'html');
  const [projectVisibility, setProjectVisibility] = useState<'public' | 'private'>(initialProject?.visibility || 'private');

  const [files, setFiles] = useState<StudioFile[]>(() => getStarterFilesForLanguage(initialProject?.language || 'html'));
  const [openTabIds, setOpenTabIds] = useState<string[]>(() => {
    const starter = getStarterFilesForLanguage(initialProject?.language || 'html');
    return starter.length ? [starter[0].id] : [];
  });
  const [activeFileId, setActiveFileId] = useState<string>(() => {
    const starter = getStarterFilesForLanguage(initialProject?.language || 'html');
    return starter[0]?.id || '';
  });

  const [showExplorer, setShowExplorer] = useState(true);
  const [editorTheme, setEditorTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [fontSize, setFontSize] = useState(14);
  const [rightPanelTab, setRightPanelTab] = useState<'preview' | 'console' | 'debugger'>('preview');
  const [previewSrcDoc, setPreviewSrcDoc] = useState('');
  const [stdinValue, setStdinValue] = useState('');
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);
  const [execStatus, setExecStatus] = useState<'idle' | 'running' | 'ok' | 'error' | 'unconfigured'>('idle');
  const [execDurationMs, setExecDurationMs] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [newItemMode, setNewItemMode] = useState<'file' | 'folder' | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const appendLog = useCallback((level: ConsoleEntry['level'], text: string) => {
    const now = new Date();
    const stamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setConsoleLogs((prev) => [...prev.slice(-150), { id: makeSafeId('log'), level, text, timestamp: stamp }]);
  }, []);

  // Load user's saved projects
  useEffect(() => {
    if (!user) {
      setSavedProjects([]);
      return;
    }
    let active = true;
    getDocs(query(collection(db, 'projects'), where('ownerId', '==', user.uid), limit(30)))
      .then((snap) => {
        if (active) {
          setSavedProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as StudioProject));
        }
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'projects'));
    return () => {
      active = false;
    };
  }, [user]);

  // Load initial project files if passed in
  const loadProjectFiles = useCallback(async (project: StudioProject) => {
    try {
      const snap = await getDocs(collection(db, 'projects', project.id, 'files'));
      const loaded = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as StudioFile);
      setActiveProjectId(project.id);
      setProjectName(project.name);
      setProjectLanguage(project.language);
      setProjectVisibility(project.visibility);
      if (loaded.length > 0) {
        loaded.sort((a, b) => a.path.localeCompare(b.path));
        setFiles(loaded);
        const firstFile = loaded.find((f) => f.kind === 'file');
        setOpenTabIds(firstFile ? [firstFile.id] : []);
        setActiveFileId(firstFile?.id || '');
      } else {
        const starter = getStarterFilesForLanguage(project.language);
        setFiles(starter);
        setOpenTabIds(starter[0] ? [starter[0].id] : []);
        setActiveFileId(starter[0]?.id || '');
      }
      setSaveFeedback(`Loaded "${project.name}"`);
      setTimeout(() => setSaveFeedback(null), 2500);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `projects/${project.id}/files`);
    }
  }, []);

  useEffect(() => {
    if (initialProject) {
      void loadProjectFiles(initialProject);
    }
  }, [initialProject, loadProjectFiles]);

  // Compile initial preview for web projects
  useEffect(() => {
    if (projectLanguage === 'html' || projectLanguage === 'css' || projectLanguage === 'javascript') {
      setPreviewSrcDoc(buildSandboxedHtmlDocument(files));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for sandboxed iframe console bridge messages
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data && event.data.source === 'creatorspace-preview') {
        const level = ['log', 'info', 'warn', 'error'].includes(event.data.level)
          ? event.data.level
          : 'log';
        appendLog(level as ConsoleEntry['level'], String(event.data.text || ''));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [appendLog]);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId && f.kind === 'file') || null,
    [files, activeFileId]
  );

  const handleOpenFile = (id: string) => {
    const target = files.find((f) => f.id === id);
    if (!target || target.kind !== 'file') return;
    setActiveFileId(id);
    setOpenTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleCloseTab = (id: string) => {
    setOpenTabIds((prev) => {
      const next = prev.filter((item) => item !== id);
      if (activeFileId === id) {
        setActiveFileId(next[next.length - 1] || '');
      }
      return next;
    });
  };

  const handleEditorChange = (value: string | undefined) => {
    if (!activeFileId) return;
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFileId ? { ...f, content: value ?? '' } : f))
    );
  };

  const handleSwitchLanguage = (lang: SupportedLanguage) => {
    setProjectLanguage(lang);
    const starter = getStarterFilesForLanguage(lang);
    setActiveProjectId(null);
    const defaultNames: Record<SupportedLanguage, string> = {
      html: 'interactive-canvas',
      css: 'style-study',
      javascript: 'js-playground',
      typescript: 'ts-workspace',
      python: 'python-workspace',
      c: 'c-program',
      cpp: 'cpp-program',
    };
    setProjectName(defaultNames[lang] || `${lang}-project`);
    setFiles(starter);
    setOpenTabIds(starter[0] ? [starter[0].id] : []);
    setActiveFileId(starter[0]?.id || '');
    setExecStatus('idle');
    setExecDurationMs(null);
    if (lang === 'html' || lang === 'css' || lang === 'javascript') {
      setRightPanelTab('preview');
      setPreviewSrcDoc(buildSandboxedHtmlDocument(starter));
    } else {
      setRightPanelTab('console');
    }
  };

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemName.trim().replace(/^\/+/, '');
    if (!trimmed || !newItemMode) return;
    const baseName = trimmed.split('/').pop() || trimmed;
    const newItem: StudioFile = {
      id: makeSafeId(newItemMode),
      path: trimmed,
      name: baseName,
      kind: newItemMode,
      language: newItemMode === 'file' ? String(inferLanguageFromFilename(baseName)) : 'folder',
      content: '',
    };
    setFiles((prev) => [...prev, newItem].sort((a, b) => a.path.localeCompare(b.path)));
    if (newItemMode === 'file') {
      setOpenTabIds((prev) => [...prev, newItem.id]);
      setActiveFileId(newItem.id);
    }
    setNewItemMode(null);
    setNewItemName('');
  };

  const handleConfirmRename = (id: string) => {
    const clean = renameValue.trim().replace(/^\/+/, '');
    if (!clean) {
      setRenamingId(null);
      return;
    }
    const baseName = clean.split('/').pop() || clean;
    setFiles((prev) =>
      prev
        .map((f) =>
          f.id === id
            ? {
                ...f,
                path: clean,
                name: baseName,
                language: f.kind === 'file' ? String(inferLanguageFromFilename(baseName)) : 'folder',
              }
            : f
        )
        .sort((a, b) => a.path.localeCompare(b.path))
    );
    setRenamingId(null);
    setRenameValue('');
  };

  const handleDeleteItem = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    handleCloseTab(id);
  };

  const handleUploadFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const list = event.target.files;
    if (!list || list.length === 0) return;
    const added: StudioFile[] = [];
    for (let i = 0; i < list.length; i += 1) {
      const file = list[i];
      if (file.size > 150_000) {
        appendLog('warn', `Skipped ${file.name}: exceeds 150 KB text upload limit.`);
        continue;
      }
      const content = await file.text();
      added.push({
        id: makeSafeId('file'),
        path: file.name,
        name: file.name,
        kind: 'file',
        language: String(inferLanguageFromFilename(file.name)),
        content,
      });
    }
    if (added.length > 0) {
      setFiles((prev) => [...prev, ...added]);
      setOpenTabIds((prev) => [...prev, added[0].id]);
      setActiveFileId(added[0].id);
      appendLog('system', `Uploaded ${added.length} file(s).`);
    }
    event.target.value = '';
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    for (const item of files) {
      if (item.kind === 'folder') {
        zip.folder(item.path);
      } else {
        zip.file(item.path, item.content);
      }
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/[^a-zA-Z0-9_-]/g, '_') || 'project'}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    appendLog('system', 'Downloaded project archive (.zip).');
  };

  const handleRun = async () => {
    setExecDurationMs(null);
    const isWebProject = projectLanguage === 'html' || projectLanguage === 'css' || projectLanguage === 'javascript';
    const hasHtml = files.some((f) => f.kind === 'file' && f.name.toLowerCase().endsWith('.html'));

    if (isWebProject && (hasHtml || projectLanguage === 'html' || projectLanguage === 'css')) {
      const started = performance.now();
      const docHtml = buildSandboxedHtmlDocument(files);
      setPreviewSrcDoc(docHtml);
      setExecDurationMs(Math.max(1, Math.round(performance.now() - started)));
      setExecStatus('ok');
      setRightPanelTab('preview');
      appendLog('system', 'Updated sandboxed browser preview.');
      return;
    }

    // Server-side isolated execution (Python, C, C++, TypeScript, standalone JS)
    setExecStatus('running');
    setRightPanelTab('console');
    appendLog('system', `Sending ${projectLanguage.toUpperCase()} project to isolated execution backend...`);

    try {
      const payloadFiles = files
        .filter((f) => f.kind === 'file')
        .map((f) => ({ name: f.name, content: f.content }));

      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: projectLanguage,
          files: payloadFiles,
          stdin: stdinValue,
        }),
      });

      const data = (await res.json()) as {
        status: string;
        stdout?: string;
        stderr?: string;
        compileOutput?: string;
        message?: string;
        durationMs?: number;
      };

      setExecDurationMs(typeof data.durationMs === 'number' ? data.durationMs : null);

      if (data.status === 'unconfigured') {
        setExecStatus('unconfigured');
        appendLog('warn', data.message || 'Isolated execution runner is not configured.');
        return;
      }

      if (data.status === 'compile_error') {
        setExecStatus('error');
        appendLog('error', data.compileOutput || data.stderr || 'Compilation failed.');
        return;
      }

      if (data.status === 'runtime_error' || data.status === 'timeout' || data.status === 'error') {
        setExecStatus('error');
        if (data.stdout) appendLog('log', data.stdout);
        appendLog('error', data.stderr || data.message || 'Execution failed.');
        return;
      }

      setExecStatus('ok');
      if (data.stdout) appendLog('log', data.stdout);
      if (data.stderr) appendLog('warn', data.stderr);
      if (!data.stdout && !data.stderr) {
        appendLog('info', 'Program finished with no output.');
      }
    } catch (err) {
      setExecStatus('error');
      appendLog('error', err instanceof Error ? err.message : 'Network error calling execution endpoint.');
    }
  };

  const handleSaveProject = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setSaving(true);
    setSaveFeedback(null);
    const projectId = activeProjectId || makeSafeId('proj');
    try {
      if (activeProjectId) {
        await updateDoc(doc(db, 'projects', projectId), {
          name: projectName.trim().slice(0, 100) || 'untitled-project',
          language: projectLanguage,
          visibility: projectVisibility,
          isPublished: projectVisibility === 'public',
          updatedAt: serverTimestamp(),
        });
      } else {
        const newProj: StudioProject = {
          id: projectId,
          ownerId: user.uid,
          name: projectName.trim().slice(0, 100) || 'untitled-project',
          description: '',
          language: projectLanguage,
          folder: 'General',
          visibility: projectVisibility,
          isPublished: projectVisibility === 'public',
          starsCount: 0,
          forksCount: 0,
        };
        await setDoc(doc(db, 'projects', projectId), {
          ownerId: user.uid,
          name: newProj.name,
          description: '',
          language: projectLanguage,
          folder: 'General',
          visibility: projectVisibility,
          isPublished: projectVisibility === 'public',
          starsCount: 0,
          forksCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setActiveProjectId(projectId);
        setSavedProjects((prev) => [newProj, ...prev]);
      }

      // Persist all files cleanly
      for (const item of files) {
        const fileDocRef = doc(db, 'projects', projectId, 'files', item.id);
        await setDoc(fileDocRef, {
          ownerId: user.uid,
          projectId,
          path: item.path,
          name: item.name,
          kind: item.kind,
          language: item.language,
          content: item.content,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setSaveFeedback('Saved to Cloud Firestore');
      appendLog('system', `Saved "${projectName}" (${files.length} items) to Firestore.`);
      setTimeout(() => setSaveFeedback(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `projects/${projectId}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicateProject = () => {
    setActiveProjectId(null);
    setProjectName(`${projectName}-copy`);
    setSaveFeedback('Duplicated locally — click Save to persist.');
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleDeleteProject = async () => {
    if (!user || !activeProjectId) return;
    try {
      await deleteDoc(doc(db, 'projects', activeProjectId));
      setSavedProjects((prev) => prev.filter((p) => p.id !== activeProjectId));
      setActiveProjectId(null);
      appendLog('system', 'Deleted project from Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${activeProjectId}`);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-[#0B0B0F] overflow-hidden">
      {/* Studio Toolbar */}
      <div className="min-h-12 px-3 py-1.5 border-b border-white/8 bg-[#12121A] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowExplorer((v) => !v)}
            aria-label="Toggle file explorer"
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <input
            type="text"
            aria-label="Project name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-36 sm:w-44 h-8 px-2.5 text-xs font-medium bg-[#0B0B0F] border border-white/10 rounded-md text-white focus:outline-none focus:border-[#8B5CF6]"
          />

          <select
            aria-label="Programming language"
            value={projectLanguage}
            onChange={(e) => handleSwitchLanguage(e.target.value as SupportedLanguage)}
            className="h-8 px-2 text-xs bg-[#0B0B0F] border border-white/10 rounded-md text-zinc-200 focus:outline-none focus:border-[#8B5CF6]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setProjectVisibility((v) => (v === 'public' ? 'private' : 'public'))}
            aria-label={`Visibility: ${projectVisibility}`}
            className="hidden sm:inline-flex items-center gap-1 h-8 px-2.5 text-xs text-zinc-300 bg-[#0B0B0F] border border-white/10 rounded-md hover:border-white/25 cursor-pointer"
          >
            {projectVisibility === 'public' ? <Globe className="w-3.5 h-3.5 text-[#60A5FA]" /> : <Lock className="w-3.5 h-3.5 text-zinc-400" />}
            <span className="capitalize">{projectVisibility}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <select
            aria-label="Editor font size"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="hidden lg:block h-8 px-2 text-xs bg-[#0B0B0F] border border-white/10 rounded-md text-zinc-300"
          >
            {[12, 13, 14, 16, 18].map((s) => (
              <option key={s} value={s}>
                {s}px
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setEditorTheme((t) => (t === 'vs-dark' ? 'light' : 'vs-dark'))}
            aria-label="Toggle editor theme"
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            {editorTheme === 'vs-dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleDuplicateProject}
            title="Duplicate project"
            aria-label="Duplicate project"
            className="hidden sm:inline-flex p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadZip()}
            title="Download project ZIP"
            aria-label="Download project ZIP"
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => void handleSaveProject()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium bg-[#1C1C26] hover:bg-[#262633] border border-white/12 text-white rounded-md transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save'}
          </button>

          <button
            type="button"
            onClick={() => void handleRun()}
            disabled={execStatus === 'running'}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-md transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {execStatus === 'running' ? 'Running...' : 'Run'}
          </button>
        </div>
      </div>

      {saveFeedback && (
        <div className="px-4 py-1.5 bg-emerald-500/10 border-b border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{saveFeedback}</span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* File Explorer */}
        {showExplorer && (
          <aside className="w-full lg:w-52 max-h-48 lg:max-h-none border-b lg:border-b-0 lg:border-r border-white/8 bg-[#101017] flex flex-col shrink-0">
            <div className="px-3 py-2 border-b border-white/8 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">Project Files</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setNewItemMode('file');
                    setNewItemName('');
                  }}
                  aria-label="New file"
                  title="New file"
                  className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/5 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewItemMode('folder');
                    setNewItemName('');
                  }}
                  aria-label="New folder"
                  title="New folder"
                  className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/5 cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  aria-label="Upload files"
                  title="Upload files"
                  className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                </button>
                <input
                  ref={uploadInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleUploadFiles(e)}
                />
              </div>
            </div>

            {newItemMode && (
              <form onSubmit={handleCreateItem} className="p-2 border-b border-white/8 flex gap-1">
                <input
                  type="text"
                  autoFocus
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder={newItemMode === 'file' ? 'app.js' : 'assets'}
                  className="flex-1 min-w-0 h-7 px-2 text-xs bg-[#0B0B0F] border border-white/15 rounded text-white focus:outline-none focus:border-[#8B5CF6]"
                />
                <button
                  type="submit"
                  className="px-2 h-7 text-xs bg-[#8B5CF6] text-white rounded cursor-pointer"
                >
                  Add
                </button>
              </form>
            )}

            <div className="flex-1 overflow-y-auto py-1.5 px-1.5 space-y-0.5">
              {files.map((item) => {
                const isActive = item.id === activeFileId;
                return (
                  <div
                    key={item.id}
                    className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs ${
                      isActive ? 'bg-[#8B5CF6]/15 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    }`}
                  >
                    {item.kind === 'folder' ? (
                      <Folder className="w-3.5 h-3.5 shrink-0 text-[#60A5FA]" />
                    ) : (
                      <FileCode2 className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                    )}
                    {renamingId === item.id ? (
                      <input
                        type="text"
                        autoFocus
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => handleConfirmRename(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleConfirmRename(item.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        className="flex-1 min-w-0 bg-[#0B0B0F] border border-[#8B5CF6] rounded px-1 text-white"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenFile(item.id)}
                        className="flex-1 min-w-0 text-left truncate cursor-pointer"
                      >
                        {item.path}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(item.id);
                        setRenameValue(item.path);
                      }}
                      aria-label={`Rename ${item.name}`}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-zinc-500 hover:text-white cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Saved Cloud Projects switcher */}
            {savedProjects.length > 0 && (
              <div className="border-t border-white/8 p-2 space-y-1 max-h-40 overflow-y-auto">
                <p className="text-[11px] font-medium text-zinc-500 px-1">My Cloud Projects</p>
                {savedProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => void loadProjectFiles(proj)}
                    className={`w-full text-left px-2 py-1 rounded text-xs truncate cursor-pointer ${
                      proj.id === activeProjectId
                        ? 'bg-white/10 text-white'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {proj.name}
                  </button>
                ))}
                {activeProjectId && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteProject()}
                    className="w-full text-left px-2 py-1 rounded text-[11px] text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    Delete active project
                  </button>
                )}
              </div>
            )}
          </aside>
        )}

        {/* Monaco Editor Column */}
        <section className="flex-1 min-w-0 flex flex-col border-b lg:border-b-0 lg:border-r border-white/8 min-h-[260px]">
          {/* Open Tabs */}
          <div className="h-9 bg-[#12121A] border-b border-white/8 flex items-center overflow-x-auto shrink-0">
            {openTabIds.map((tabId) => {
              const file = files.find((f) => f.id === tabId);
              if (!file) return null;
              const isActive = tabId === activeFileId;
              return (
                <div
                  key={tabId}
                  className={`flex items-center gap-2 h-full px-3 border-r border-white/8 text-xs whitespace-nowrap shrink-0 ${
                    isActive ? 'bg-[#0B0B0F] text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFileId(tabId)}
                    className="cursor-pointer"
                  >
                    {file.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCloseTab(tabId)}
                    aria-label={`Close ${file.name}`}
                    className="text-zinc-500 hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex-1 min-h-0">
            {activeFile ? (
              <Editor
                height="100%"
                theme={editorTheme}
                language={activeFile.language}
                value={activeFile.content}
                onChange={handleEditorChange}
                options={{
                  fontSize,
                  fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                  minimap: { enabled: false },
                  automaticLayout: true,
                  tabSize: 2,
                  scrollBeyondLastLine: false,
                  wordWrap: 'off',
                  lineNumbers: 'on',
                  lineNumbersMinChars: 3,
                  folding: true,
                  bracketPairColorization: { enabled: true },
                }}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-zinc-500">
                Select or create a file to begin editing.
              </div>
            )}
          </div>
        </section>

        {/* Preview / Console / Debugger Column */}
        <section className="w-full lg:w-[44%] min-w-0 flex flex-col bg-[#0E0E14] min-h-[260px]">
          <div className="h-9 border-b border-white/8 bg-[#12121A] px-2 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRightPanelTab('preview')}
                className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded text-xs font-medium cursor-pointer ${
                  rightPanelTab === 'preview' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setRightPanelTab('console')}
                className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded text-xs font-medium cursor-pointer ${
                  rightPanelTab === 'console' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                Console
              </button>
              <button
                type="button"
                onClick={() => setRightPanelTab('debugger')}
                className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded text-xs font-medium cursor-pointer ${
                  rightPanelTab === 'debugger' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Bug className="w-3.5 h-3.5" />
                Debugger
              </button>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400 tabular-nums pr-1">
              {execDurationMs !== null && <span>{execDurationMs}ms</span>}
              {execStatus !== 'idle' && (
                <span
                  className={
                    execStatus === 'ok'
                      ? 'text-emerald-400'
                      : execStatus === 'unconfigured'
                      ? 'text-amber-400'
                      : execStatus === 'running'
                      ? 'text-[#60A5FA]'
                      : 'text-rose-400'
                  }
                >
                  {execStatus === 'ok'
                    ? 'Ready'
                    : execStatus === 'unconfigured'
                    ? 'Setup needed'
                    : execStatus === 'running'
                    ? 'Running'
                    : 'Error'}
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col">
            {rightPanelTab === 'preview' && (
              projectLanguage === 'html' || projectLanguage === 'css' || projectLanguage === 'javascript' ? (
                <iframe
                  title="CreatorSpace Sandboxed Live Preview"
                  sandbox="allow-scripts"
                  srcDoc={previewSrcDoc}
                  className="w-full h-full bg-[#0B0B0F] border-0"
                />
              ) : (
                <div className="p-6 text-sm text-zinc-400 space-y-3">
                  <p className="text-white font-medium">
                    {projectLanguage.toUpperCase()} outputs to the Console panel
                  </p>
                  <p className="leading-relaxed">
                    Browser preview renders HTML, CSS, and JavaScript inside a restricted iframe. Click
                    Run to send {projectLanguage.toUpperCase()} code to the isolated server-side runner.
                  </p>
                </div>
              )
            )}

            {rightPanelTab === 'console' && (
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="flex items-center justify-between px-3 py-2 border-b border-white/6">
                  <span className="text-xs text-zinc-400">Output stream</span>
                  <button
                    type="button"
                    onClick={() => setConsoleLogs([])}
                    className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Clear console
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1.5">
                  {!capabilities.isolatedRunnerConfigured &&
                    (projectLanguage === 'python' ||
                      projectLanguage === 'c' ||
                      projectLanguage === 'cpp' ||
                      projectLanguage === 'typescript') && (
                      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 font-sans leading-relaxed flex gap-2 mb-3">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                        <div>
                          <p className="font-semibold text-amber-100">
                            Isolated execution runner not configured
                          </p>
                          <p className="text-xs text-amber-200/80 mt-0.5">
                            Configure <code className="font-mono">CODE_EXECUTION_URL</code> in server environment variables
                            to point to a sandboxed container runner (CPU/memory/network limited) for Python, C, C++, and TypeScript execution.
                          </p>
                        </div>
                      </div>
                    )}
                  {consoleLogs.length === 0 ? (
                    <p className="text-zinc-500 font-sans">Console is ready. Click Run to execute code.</p>
                  ) : (
                    consoleLogs.map((entry) => (
                      <div key={entry.id} className="flex gap-2 whitespace-pre-wrap break-words">
                        <span className="text-zinc-600 shrink-0 tabular-nums">{entry.timestamp}</span>
                        <span
                          className={
                            entry.level === 'error'
                              ? 'text-rose-300'
                              : entry.level === 'warn'
                              ? 'text-amber-300'
                              : entry.level === 'system'
                              ? 'text-[#A78BFA]'
                              : 'text-zinc-200'
                          }
                        >
                          {entry.text}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                <div className="border-t border-white/8 p-2.5 bg-[#101017] space-y-1.5">
                  <label htmlFor="studio-stdin" className="block text-[11px] text-zinc-400">
                    Standard Input (stdin for server-side execution)
                  </label>
                  <textarea
                    id="studio-stdin"
                    rows={2}
                    value={stdinValue}
                    onChange={(e) => setStdinValue(e.target.value)}
                    placeholder="Enter input passed to stdin when running Python, C, or C++..."
                    className="w-full p-2 text-xs font-mono bg-[#0B0B0F] border border-white/10 rounded text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#8B5CF6] resize-none"
                  />
                </div>
              </div>
            )}

            {rightPanelTab === 'debugger' && (
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Bug className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-white">
                      {capabilities.debuggerConfigured
                        ? 'GDB-Compatible Debugger Ready'
                        : 'Interactive Debugger Requires Container Setup'}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {capabilities.debuggerConfigured
                        ? 'Connect breakpoints and inspect call stacks for C and C++ sessions.'
                        : 'CreatorSpace does not simulate fake breakpoints, step-over, or variable inspection. ' +
                          'For C and C++ GDB-compatible debugging, configure CODE_DEBUGGER_URL to an isolated container debugging service. ' +
                          'For HTML/CSS/JS, use browser DevTools alongside the live preview.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
