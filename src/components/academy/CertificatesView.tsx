import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Award, CheckCircle2, Copy, Download, Lock } from 'lucide-react';
import { ACADEMY_ACHIEVEMENTS } from '../../data/academy';
import { buildCertificateShareUrl } from '../../lib/academyLogic';
import type { CertificateRecord } from '../../types';

interface CertificatesViewProps {
  certificates: CertificateRecord[];
  unlockedAchievementIds: string[];
  sharedCert?: CertificateRecord | null;
}

export function downloadCertificatePdf(cert: CertificateRecord) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  doc.setFillColor(11, 11, 15);
  doc.rect(0, 0, w, h, 'F');
  doc.setDrawColor(139, 92, 246);
  doc.setLineWidth(3);
  doc.rect(28, 28, w - 56, h - 56);

  doc.setTextColor(167, 139, 250);
  doc.setFontSize(14);
  doc.text('CREATORSPACE ACADEMY', w / 2, 115, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(34);
  doc.text('Certificate of Completion', w / 2, 175, { align: 'center' });

  doc.setTextColor(161, 161, 170);
  doc.setFontSize(14);
  doc.text('This certifies that', w / 2, 230, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.text(cert.recipientName, w / 2, 275, { align: 'center' });

  doc.setTextColor(161, 161, 170);
  doc.setFontSize(13);
  doc.text('successfully completed all required modules and assessments for', w / 2, 320, { align: 'center' });

  doc.setTextColor(196, 181, 253);
  doc.setFontSize(22);
  doc.text(`${cert.courseTitle} (${cert.languageLabel})`, w / 2, 365, { align: 'center' });

  doc.setTextColor(212, 212, 216);
  doc.setFontSize(12);
  doc.text(
    `Score: ${cert.scorePercent}%   ·   Lessons Completed: ${cert.lessonsCompleted}   ·   Issued: ${cert.issuedDateIso}`,
    w / 2,
    430,
    { align: 'center' }
  );

  doc.setTextColor(113, 113, 122);
  doc.setFontSize(10);
  doc.text(`Certificate ID: ${cert.id}`, w / 2, 505, { align: 'center' });

  const safeFile = cert.courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`creatorspace-${safeFile}-certificate.pdf`);
}

export function CertificatesView({
  certificates,
  unlockedAchievementIds,
  sharedCert,
}: CertificatesViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const unlockedSet = new Set(unlockedAchievementIds);

  const copyShare = (cert: CertificateRecord) => {
    const url = buildCertificateShareUrl(window.location.origin, cert.id);
    void navigator.clipboard?.writeText(url);
    setCopiedId(cert.id);
    window.setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-8">
      {sharedCert && (
        <section className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-3">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Verified Public Certificate · ID {sharedCert.id}
          </p>
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
            {sharedCert.recipientName} — {sharedCert.courseTitle}
          </h3>
          <p className="text-xs text-zinc-700 dark:text-zinc-300 tabular-nums">
            {sharedCert.languageLabel} · Score {sharedCert.scorePercent}% · {sharedCert.lessonsCompleted} lessons · Issued {sharedCert.issuedDateIso}
          </p>
          <button
            type="button"
            onClick={() => downloadCertificatePdf(sharedCert)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Verified PDF
          </button>
        </section>
      )}

      {/* Earned Certificates */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Earned Certificates</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Certificates require 100% lesson completion and a 70%+ average on knowledge checks.
          </p>
        </div>

        {certificates.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-10 text-center space-y-2">
            <Award className="w-6 h-6 text-zinc-400 mx-auto" />
            <p className="text-sm font-medium text-zinc-900 dark:text-white">No certificates issued yet</p>
            <p className="text-xs text-zinc-500">
              Complete any Academy track and pass its knowledge checks to unlock your downloadable PDF certificate.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {certificates.map((cert) => (
              <article
                key={cert.id}
                className="rounded-2xl border border-violet-500/30 bg-white dark:bg-[#15151D] p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                      CreatorSpace Academy Certificate
                    </p>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{cert.courseTitle}</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">Awarded to {cert.recipientName}</p>
                  </div>
                  <Award className="w-6 h-6 text-emerald-500 shrink-0" />
                </div>
                <p className="text-xs text-zinc-500 tabular-nums">
                  {cert.languageLabel} · Score {cert.scorePercent}% · {cert.lessonsCompleted} lessons · {cert.issuedDateIso}
                </p>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-200 dark:border-white/8">
                  <button
                    type="button"
                    onClick={() => downloadCertificatePdf(cert)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => copyShare(cert)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-zinc-300 dark:border-white/15 text-zinc-800 dark:text-zinc-200 rounded-lg cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedId === cert.id ? 'Link Copied' : 'Copy Share Link'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Achievements */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Achievements &amp; Milestones</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            {unlockedSet.size} / {ACADEMY_ACHIEVEMENTS.length} unlocked from verified activity
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACADEMY_ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-5 space-y-2 ${
                  unlocked
                    ? 'border-emerald-500/35 bg-emerald-500/5'
                    : 'border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">{ach.title}</h3>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{ach.description}</p>
                <p className="text-[11px] text-zinc-500">{ach.criteriaLabel}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
