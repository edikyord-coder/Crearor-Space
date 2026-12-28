import React from 'react';
import type { AcademyDiagramKey } from '../../types';

interface ConceptDiagramProps {
  kind?: AcademyDiagramKey;
}

export function ConceptDiagram({ kind }: ConceptDiagramProps) {
  if (!kind || kind === 'none') return null;

  return (
    <figure className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0E0E14] p-4 space-y-2">
      <div className="overflow-x-auto">
        {kind === 'event-loop' && (
          <svg viewBox="0 0 600 170" className="w-full max-w-[560px] h-auto mx-auto" role="img" aria-label="JavaScript Event Loop diagram showing Call Stack, Web APIs, Microtask Queue, and Macrotask Queue">
            <rect x="16" y="24" width="120" height="120" rx="10" fill="#1E1E2E" stroke="#8B5CF6" strokeWidth="1.5" />
            <text x="76" y="50" textAnchor="middle" fill="#E4E4E7" fontSize="12" fontWeight="600">Call Stack</text>
            <rect x="30" y="64" width="92" height="24" rx="5" fill="#8B5CF6" fillOpacity="0.28" />
            <text x="76" y="80" textAnchor="middle" fill="#DDD6FE" fontSize="10">sync() frame</text>
            <rect x="30" y="96" width="92" height="24" rx="5" fill="#3B82F6" fillOpacity="0.2" />
            <text x="76" y="112" textAnchor="middle" fill="#BFDBFE" fontSize="10">main()</text>

            <rect x="180" y="24" width="130" height="52" rx="10" fill="#1E1E2E" stroke="#3B82F6" strokeWidth="1.5" />
            <text x="245" y="54" textAnchor="middle" fill="#E4E4E7" fontSize="11" fontWeight="600">Host / Web APIs</text>

            <rect x="355" y="24" width="225" height="52" rx="10" fill="#1E1E2E" stroke="#10B981" strokeWidth="1.5" />
            <text x="467" y="45" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="600">1. Microtask Queue (Promises)</text>
            <text x="467" y="62" textAnchor="middle" fill="#A1A1AA" fontSize="10">Drains completely first</text>

            <rect x="355" y="92" width="225" height="52" rx="10" fill="#1E1E2E" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="467" y="113" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="600">2. Macrotask Queue (Timers/UI)</text>
            <text x="467" y="130" textAnchor="middle" fill="#A1A1AA" fontSize="10">Runs after microtasks</text>

            <path d="M136 50 H178 M310 50 H353 M245 76 V118 H353" stroke="#71717A" strokeWidth="1.5" fill="none" />
            <path d="M355 130 C260 162, 160 162, 120 144" stroke="#8B5CF6" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
            <text x="240" y="160" textAnchor="middle" fill="#A78BFA" fontSize="10">Event Loop pushes when stack is empty</text>
          </svg>
        )}

        {kind === 'dom-tree' && (
          <svg viewBox="0 0 560 165" className="w-full max-w-[520px] h-auto mx-auto" role="img" aria-label="DOM Tree hierarchy from document to html, head, body, main, and elements">
            <rect x="220" y="10" width="120" height="32" rx="8" fill="#1E1E2E" stroke="#8B5CF6" strokeWidth="1.5" />
            <text x="280" y="30" textAnchor="middle" fill="#F4F4F6" fontSize="12" fontWeight="600">document</text>

            <rect x="220" y="58" width="120" height="30" rx="8" fill="#1E1E2E" stroke="#3B82F6" strokeWidth="1.5" />
            <text x="280" y="77" textAnchor="middle" fill="#DBEAFE" fontSize="11">&lt;html&gt;</text>

            <rect x="90" y="112" width="110" height="32" rx="8" fill="#1E1E2E" stroke="#52525B" />
            <text x="145" y="132" textAnchor="middle" fill="#D4D4D8" fontSize="11">&lt;head&gt;</text>

            <rect x="235" y="112" width="110" height="32" rx="8" fill="#1E1E2E" stroke="#10B981" />
            <text x="290" y="132" textAnchor="middle" fill="#6EE7B7" fontSize="11">&lt;main&gt;</text>

            <rect x="380" y="112" width="110" height="32" rx="8" fill="#1E1E2E" stroke="#52525B" />
            <text x="435" y="132" textAnchor="middle" fill="#D4D4D8" fontSize="11">&lt;footer&gt;</text>

            <path d="M280 42 V58 M280 88 V100 H145 V112 M280 100 V112 M280 100 H435 V112" stroke="#71717A" strokeWidth="1.5" fill="none" />
          </svg>
        )}

        {kind === 'memory-stack-heap' && (
          <svg viewBox="0 0 560 155" className="w-full max-w-[520px] h-auto mx-auto" role="img" aria-label="Memory diagram comparing Stack primitives and references against Heap objects">
            <rect x="28" y="18" width="200" height="120" rx="10" fill="#1E1E2E" stroke="#3B82F6" strokeWidth="1.5" />
            <text x="128" y="40" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="600">Stack (Fast, Fixed)</text>
            <rect x="46" y="54" width="164" height="28" rx="6" fill="#3B82F6" fillOpacity="0.18" />
            <text x="128" y="72" textAnchor="middle" fill="#E4E4E7" fontSize="11">count = 42 (primitive)</text>
            <rect x="46" y="92" width="164" height="28" rx="6" fill="#8B5CF6" fillOpacity="0.22" />
            <text x="128" y="110" textAnchor="middle" fill="#DDD6FE" fontSize="11">user → 0xA4F</text>

            <rect x="330" y="18" width="200" height="120" rx="10" fill="#1E1E2E" stroke="#8B5CF6" strokeWidth="1.5" />
            <text x="430" y="40" textAnchor="middle" fill="#C4B5FD" fontSize="12" fontWeight="600">Heap (Dynamic Objects)</text>
            <rect x="352" y="64" width="156" height="52" rx="8" fill="#8B5CF6" fillOpacity="0.18" />
            <text x="430" y="86" textAnchor="middle" fill="#E4E4E7" fontSize="11">0xA4F</text>
            <text x="430" y="103" textAnchor="middle" fill="#A1A1AA" fontSize="10">{`{ name: "Ada" }`}</text>

            <path d="M210 106 C265 106, 285 90, 350 90" stroke="#A78BFA" strokeWidth="2" fill="none" />
          </svg>
        )}

        {kind === 'array-methods' && (
          <svg viewBox="0 0 560 120" className="w-full max-w-[520px] h-auto mx-auto" role="img" aria-label="Array pipeline showing filter, map, and reduce transforming numbers">
            <rect x="14" y="34" width="110" height="50" rx="8" fill="#1E1E2E" stroke="#52525B" />
            <text x="69" y="56" textAnchor="middle" fill="#A1A1AA" fontSize="10">Input</text>
            <text x="69" y="72" textAnchor="middle" fill="#F4F4F6" fontSize="11">[55, 82, 91]</text>

            <rect x="156" y="34" width="110" height="50" rx="8" fill="#1E1E2E" stroke="#3B82F6" />
            <text x="211" y="56" textAnchor="middle" fill="#93C5FD" fontSize="10">filter(≥70)</text>
            <text x="211" y="72" textAnchor="middle" fill="#F4F4F6" fontSize="11">[82, 91]</text>

            <rect x="298" y="34" width="110" height="50" rx="8" fill="#1E1E2E" stroke="#8B5CF6" />
            <text x="353" y="56" textAnchor="middle" fill="#C4B5FD" fontSize="10">map(+5)</text>
            <text x="353" y="72" textAnchor="middle" fill="#F4F4F6" fontSize="11">[87, 96]</text>

            <rect x="440" y="34" width="106" height="50" rx="8" fill="#1E1E2E" stroke="#10B981" />
            <text x="493" y="56" textAnchor="middle" fill="#6EE7B7" fontSize="10">reduce(sum)</text>
            <text x="493" y="72" textAnchor="middle" fill="#F4F4F6" fontSize="12" fontWeight="600">183</text>

            <path d="M124 59 H154 M266 59 H296 M408 59 H438" stroke="#71717A" strokeWidth="1.5" />
          </svg>
        )}

        {kind === 'scope-chain' && (
          <svg viewBox="0 0 540 140" className="w-full max-w-[500px] h-auto mx-auto" role="img" aria-label="Nested lexical scope boxes illustrating closure access">
            <rect x="20" y="12" width="500" height="116" rx="12" fill="#181822" stroke="#52525B" />
            <text x="40" y="34" fill="#A1A1AA" fontSize="11">Global Scope</text>
            <rect x="52" y="44" width="436" height="72" rx="10" fill="#1E1E2E" stroke="#3B82F6" />
            <text x="72" y="64" fill="#93C5FD" fontSize="11">makeCounter() Scope — let count = 0</text>
            <rect x="92" y="74" width="356" height="32" rx="8" fill="#8B5CF6" fillOpacity="0.2" stroke="#8B5CF6" />
            <text x="270" y="94" textAnchor="middle" fill="#EDE9FE" fontSize="11">Inner Closure reads &amp; updates count</text>
          </svg>
        )}

        {(kind === 'http-cycle' || kind === 'git-workflow' || kind === 'relational-schema' || kind === 'ml-pipeline' || kind === 'react-lifecycle') && (
          <svg viewBox="0 0 560 110" className="w-full max-w-[520px] h-auto mx-auto" role="img" aria-label={`Architecture flow diagram for ${kind}`}>
            {kind === 'http-cycle' && (
              <>
                <rect x="24" y="30" width="130" height="48" rx="8" fill="#1E1E2E" stroke="#3B82F6" />
                <text x="89" y="58" textAnchor="middle" fill="#E4E4E7" fontSize="12">Client App</text>
                <rect x="214" y="30" width="130" height="48" rx="8" fill="#1E1E2E" stroke="#8B5CF6" />
                <text x="279" y="58" textAnchor="middle" fill="#E4E4E7" fontSize="12">REST API</text>
                <rect x="404" y="30" width="130" height="48" rx="8" fill="#1E1E2E" stroke="#10B981" />
                <text x="469" y="58" textAnchor="middle" fill="#E4E4E7" fontSize="12">Database</text>
                <path d="M154 46 H214 M214 62 H154 M344 46 H404 M404 62 H344" stroke="#A1A1AA" strokeWidth="1.5" />
                <text x="184" y="39" textAnchor="middle" fill="#A1A1AA" fontSize="9">REQ</text>
                <text x="184" y="76" textAnchor="middle" fill="#6EE7B7" fontSize="9">RES</text>
              </>
            )}
            {kind === 'git-workflow' && (
              <>
                <rect x="18" y="30" width="118" height="48" rx="8" fill="#1E1E2E" stroke="#52525B" />
                <text x="77" y="58" textAnchor="middle" fill="#E4E4E7" fontSize="11">Working Tree</text>
                <rect x="156" y="30" width="118" height="48" rx="8" fill="#1E1E2E" stroke="#3B82F6" />
                <text x="215" y="58" textAnchor="middle" fill="#BFDBFE" fontSize="11">Staging (add)</text>
                <rect x="294" y="30" width="118" height="48" rx="8" fill="#1E1E2E" stroke="#8B5CF6" />
                <text x="353" y="58" textAnchor="middle" fill="#DDD6FE" fontSize="11">Commit</text>
                <rect x="432" y="30" width="112" height="48" rx="8" fill="#1E1E2E" stroke="#10B981" />
                <text x="488" y="58" textAnchor="middle" fill="#6EE7B7" fontSize="11">Remote (push)</text>
                <path d="M136 54 H156 M274 54 H294 M412 54 H432" stroke="#71717A" strokeWidth="1.5" />
              </>
            )}
            {kind === 'relational-schema' && (
              <>
                <rect x="30" y="20" width="140" height="68" rx="8" fill="#1E1E2E" stroke="#3B82F6" />
                <text x="100" y="42" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="600">users</text>
                <text x="100" y="64" textAnchor="middle" fill="#D4D4D8" fontSize="10">PK id · username</text>
                <rect x="210" y="20" width="150" height="68" rx="8" fill="#1E1E2E" stroke="#8B5CF6" />
                <text x="285" y="42" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontWeight="600">enrollments</text>
                <text x="285" y="64" textAnchor="middle" fill="#D4D4D8" fontSize="10">FK user_id · course_id</text>
                <rect x="400" y="20" width="130" height="68" rx="8" fill="#1E1E2E" stroke="#10B981" />
                <text x="465" y="42" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="600">courses</text>
                <text x="465" y="64" textAnchor="middle" fill="#D4D4D8" fontSize="10">PK id · title</text>
                <path d="M170 54 H210 M360 54 H400" stroke="#71717A" strokeWidth="1.5" />
              </>
            )}
            {kind === 'ml-pipeline' && (
              <>
                <rect x="18" y="30" width="118" height="48" rx="8" fill="#1E1E2E" stroke="#52525B" />
                <text x="77" y="58" textAnchor="middle" fill="#E4E4E7" fontSize="11">Split Data</text>
                <rect x="156" y="30" width="118" height="48" rx="8" fill="#1E1E2E" stroke="#3B82F6" />
                <text x="215" y="58" textAnchor="middle" fill="#BFDBFE" fontSize="11">Fit on Train</text>
                <rect x="294" y="30" width="118" height="48" rx="8" fill="#1E1E2E" stroke="#8B5CF6" />
                <text x="353" y="58" textAnchor="middle" fill="#DDD6FE" fontSize="11">Tune on Val</text>
                <rect x="432" y="30" width="112" height="48" rx="8" fill="#1E1E2E" stroke="#10B981" />
                <text x="488" y="58" textAnchor="middle" fill="#6EE7B7" fontSize="11">Test Once</text>
                <path d="M136 54 H156 M274 54 H294 M412 54 H432" stroke="#71717A" strokeWidth="1.5" />
              </>
            )}
            {kind === 'react-lifecycle' && (
              <>
                <rect x="24" y="30" width="130" height="48" rx="8" fill="#1E1E2E" stroke="#3B82F6" />
                <text x="89" y="58" textAnchor="middle" fill="#BFDBFE" fontSize="11">State / Props</text>
                <rect x="214" y="30" width="130" height="48" rx="8" fill="#1E1E2E" stroke="#8B5CF6" />
                <text x="279" y="58" textAnchor="middle" fill="#DDD6FE" fontSize="11">Pure Render</text>
                <rect x="404" y="30" width="130" height="48" rx="8" fill="#1E1E2E" stroke="#10B981" />
                <text x="469" y="58" textAnchor="middle" fill="#6EE7B7" fontSize="11">DOM Commit</text>
                <path d="M154 54 H214 M344 54 H404" stroke="#71717A" strokeWidth="1.5" />
              </>
            )}
          </svg>
        )}
      </div>
      <figcaption className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
        Visual mental model · {kind.replace(/-/g, ' ')}
      </figcaption>
    </figure>
  );
}
