"use client";

import { jsPDF } from "jspdf";

export interface CertificatePayload {
  learnerName: string;
  moduleTitle: string;
  lessonCount: number;
  completionDate: string;
}

export function downloadModuleCertificatePdf({
  learnerName,
  moduleTitle,
  lessonCount,
  completionDate,
}: CertificatePayload): void {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Chalkboard green background with warm wooden border
  doc.setFillColor(29, 58, 52);
  doc.rect(0, 0, width, height, "F");

  doc.setDrawColor(138, 90, 50);
  doc.setLineWidth(18);
  doc.rect(18, 18, width - 36, height - 36, "S");

  doc.setDrawColor(244, 197, 66);
  doc.setLineWidth(2);
  doc.rect(36, 36, width - 72, height - 72, "S");

  doc.setTextColor(244, 197, 66);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("MISTER B'S AI ACADEMY (MR.B)", width / 2, 95, { align: "center" });

  doc.setTextColor(242, 239, 230);
  doc.setFontSize(34);
  doc.text("Certificate of Completion", width / 2, 155, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(15);
  doc.text("This certifies that", width / 2, 210, { align: "center" });

  doc.setTextColor(244, 197, 66);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(learnerName.trim() || "Dedicated AI Learner", width / 2, 260, {
    align: "center",
  });

  doc.setTextColor(242, 239, 230);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(15);
  doc.text(
    `has successfully completed all ${lessonCount} lessons and passed all quizzes in`,
    width / 2,
    315,
    { align: "center" }
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(moduleTitle, width / 2, 358, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(199, 212, 207);
  doc.text(`Issued on ${completionDate}`, 90, height - 80);
  doc.text("Signed: Mister B (MR.B), AI Instructor", width - 90, height - 80, {
    align: "right",
  });

  const slug = moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`mrb-certificate-${slug}.pdf`);
}
