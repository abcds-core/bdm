import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  PageBreak,
} from "docx";
import { ACKNOWLEDGEMENTS } from "../text/acknowledgements";

const FONT = "Arial";
const BASE_SIZE = 22; // 11pt (docx sizes are in half-points)

// Turns [1, 2, 3, 5] into "1-3,5". Two consecutive numbers become "1-2".
function formatAffiliationNumbers(numbers) {
  const sorted = [...new Set(numbers)].sort((a, b) => a - b);
  const groups = [];
  let start = null;
  let prev = null;

  for (const n of sorted) {
    if (start === null) {
      start = prev = n;
    } else if (n === prev + 1) {
      prev = n;
    } else {
      groups.push([start, prev]);
      start = prev = n;
    }
  }
  if (start !== null) groups.push([start, prev]);

  return groups.map(([a, b]) => (a === b ? String(a) : `${a}-${b}`)).join(",");
}

function buildAffiliation({
  center,
  school,
  department,
  organization,
  address,
}) {
  return [center, school, department, organization, address]
    .map((part) => (part || "").trim())
    .filter(Boolean)
    .join(", ");
}

export async function generateTitlePageDocx({ title, authors }) {
  // 1. Assign each unique organization a number, in order of first appearance
  const affiliationNumbers = new Map();
  authors.forEach((author) => {
    author.affiliations.forEach((affiliation) => {
      const authorAffiliation = buildAffiliation(affiliation);
      if (authorAffiliation && !affiliationNumbers.has(authorAffiliation)) {
        affiliationNumbers.set(authorAffiliation, affiliationNumbers.size + 1);
      }
    });
  });

  // 2. Build the inline author line: Name¹, Name², Name¹, and Name³
  const authorRuns = [];
  authors.forEach((author, index) => {
    const numbers = author.affiliations
      .map((affiliation) => buildAffiliation(affiliation))
      .filter(Boolean)
      .map((key) => affiliationNumbers.get(key));

    const label = formatAffiliationNumbers(numbers);

    authorRuns.push(
      new TextRun({
        text: author.name,
        font: FONT,
        size: BASE_SIZE,
      }),
    );

    if (label) {
      authorRuns.push(
        new TextRun({
          text: label,
          superScript: true,
          font: FONT,
          size: BASE_SIZE,
        }),
      );
    }

    const isLast = index === authors.length - 1;
    const isSecondToLast = index === authors.length - 2;
    if (!isLast) {
      authorRuns.push(
        new TextRun({
          text: isSecondToLast ? ", and " : ", ",
          font: FONT,
          size: BASE_SIZE,
        }),
      );
    }
  });

  // 3. Build the numbered affiliation list below the authors
  const affiliationParagraphs = Array.from(affiliationNumbers.entries()).map(
    ([affiliation, number]) =>
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: String(number),
            superScript: true,
            font: FONT,
            size: BASE_SIZE,
          }),
          new TextRun({
            text: ` ${affiliation}`,
            font: FONT,
            size: BASE_SIZE,
          }),
        ],
      }),
  );

  // 4. Static acknowledgements, split into paragraphs on blank lines
  const acknowledgementParagraphs = ACKNOWLEDGEMENTS.split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (paragraph) =>
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: paragraph,
              font: FONT,
              size: BASE_SIZE,
            }),
          ],
        }),
    );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 }, // US Letter
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 1500, after: 480 },
            children: [
              new TextRun({
                text: title,
                bold: true,
                font: FONT,
                size: BASE_SIZE,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { after: 360 },
            children: [
              new TextRun({
                text: "Authors: ",
                bold: true,
                font: FONT,
                size: BASE_SIZE,
              }),
              ...authorRuns,
              new TextRun({
                text: " for the Alzheimer's Biomarkers Consortium-Down Syndrome (ABC-DS) Investigators",
                font: FONT,
                size: BASE_SIZE,
              }),
              new TextRun({
                text: "*",
                superScript: true,
                font: FONT,
                size: BASE_SIZE,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: "Affiliations",
                bold: true,
                font: FONT,
                size: BASE_SIZE,
              }),
            ],
          }),
          ...affiliationParagraphs,
          new Paragraph({
            children: [new PageBreak()],
          }),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: "Acknowledgements",
                bold: true,
                font: FONT,
                size: BASE_SIZE,
              }),
            ],
          }),
          ...acknowledgementParagraphs,
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}
