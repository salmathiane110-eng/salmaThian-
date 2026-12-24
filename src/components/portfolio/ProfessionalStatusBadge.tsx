import { getProfessionalStatusLabel, type ProfessionalStatus } from "@/lib/professional-status";

export function ProfessionalStatusBadge({ status }: { status: ProfessionalStatus }) {
  return (
    <span className={`professional-status-badge professional-status-${status}`}>
      <span aria-hidden="true" />
      {getProfessionalStatusLabel(status)}
    </span>
  );
}
