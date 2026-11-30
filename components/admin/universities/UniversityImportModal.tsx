"use client";

import CsvImportModal from "@/components/admin/ui/CsvImportModal";
import { useImportUniversities } from "@/lib/admin/universities";
import type { UniversityImportRow } from "@/lib/api/adminUniversities";

// Same limit as the API (university.constants.ts)
const MAX_ROWS = 200;

// Same columns as IMPORT_COLUMNS on the server. The example is made up and stays a draft.
const TEMPLATE = [
  "name,country,city,type,intro,website,levels,subjects,ielts,tuition_fee,fee_note,intakes,order,featured,published",
  'Example University,Sweden,Stockholm,Non-partner,"Replace this row, which is only an example.",https://example.com,Undergraduate; Postgraduate,Business; IT,6.5,9000,,January; September,,no,no',
];

export default function UniversityImportModal({ onClose }: { onClose: () => void }) {
  const importCsv = useImportUniversities();

  return (
    <CsvImportModal<UniversityImportRow>
      subtitle="Add or update many universities at once"
      maxRows={MAX_ROWS}
      template={TEMPLATE}
      templateName="universities-template.csv"
      notes={
        <>
          <li><strong>name</strong> and <strong>country</strong> are required. A new university also needs <strong>city</strong> and <strong>type</strong> (Partner, Non-partner or Research Listing).</li>
          <li>The country must already be in the Countries list.</li>
          <li>A row with the same name and country as an existing university updates it.</li>
          <li>Separate several levels, subjects or intake months with <code>;</code></li>
          <li>tuition_fee is the lowest yearly fee in euros, digits only. Images are added from the edit form.</li>
        </>
      }
      rowDetail={(row) => row.country}
      busy={importCsv.isPending}
      onRun={(csv, dryRun) => importCsv.mutateAsync({ csv, dryRun })}
      onClose={onClose}
    />
  );
}
