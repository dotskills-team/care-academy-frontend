"use client";

import CsvImportModal from "@/components/admin/ui/CsvImportModal";
import { useImportPrograms } from "@/lib/admin/programs";
import type { ProgramImportRow } from "@/lib/api/adminPrograms";

// Same limit as the API (program.constants.ts)
const MAX_ROWS = 200;

// Same columns as IMPORT_COLUMNS on the server
const TEMPLATE = [
  "kind,name,description,subjects,icon,order,published",
  "level,Diploma,Career-focused study,Business; Hospitality; IT,,,no",
  "subject,Architecture,,,🏛️,,no",
];

export default function ProgramImportModal({ onClose }: { onClose: () => void }) {
  const importCsv = useImportPrograms();

  return (
    <CsvImportModal<ProgramImportRow>
      subtitle="Add or update many study programs at once"
      maxRows={MAX_ROWS}
      template={TEMPLATE}
      templateName="study-programs-template.csv"
      notes={
        <>
          <li><strong>kind</strong> (level or subject) and <strong>name</strong> are required.</li>
          <li>Study levels use description and subjects (separate subjects with <code>;</code>). Subject categories use icon.</li>
          <li>A row with the same kind and name as an existing entry updates it.</li>
        </>
      }
      rowDetail={(row) =>
        row.kind ? (row.kind === "level" ? "Study level" : "Subject category") : ""
      }
      busy={importCsv.isPending}
      onRun={(csv, dryRun) => importCsv.mutateAsync({ csv, dryRun })}
      onClose={onClose}
    />
  );
}
